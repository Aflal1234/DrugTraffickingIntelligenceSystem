package com.cyber.platform.controller;

import com.cyber.platform.model.*;
import com.cyber.platform.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.file.Paths;
import java.security.Principal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@CrossOrigin
public class ReportController {

    private final ReportRepository reportRepository;
    private final CaseRepository caseRepository;
    private final SuspectRepository suspectRepository;
    private final EvidenceRepository evidenceRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;

    @GetMapping("/case/{caseId}")
    public List<Report> getReportsByCase(@PathVariable String caseId) {
        return reportRepository.findByAssociatedCaseCaseId(caseId);
    }

    @PostMapping
    public ResponseEntity<?> generateReport(@RequestParam("caseId") Long caseId, Principal principal) {
        Optional<Case> caseOpt = caseRepository.findById(caseId);
        if (caseOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Case not found");
        }
        Case currentCase = caseOpt.get();
        List<Suspect> suspects = suspectRepository.findByAssociatedCaseId(caseId);
        List<Evidence> evidenceList = evidenceRepository.findByAssociatedCaseId(caseId);

        User currentUser = userRepository.findByUsername(principal.getName()).orElse(null);

        // Generate Report Content (HTML format)
        StringBuilder html = new StringBuilder();
        html.append("<html><head>");
        html.append("<style>");
        html.append("body { font-family: Arial, sans-serif; margin: 40px; color: #333; }");
        html.append("h1 { color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; }");
        html.append("h2 { color: #0f766e; margin-top: 30px; }");
        html.append("table { width: 100%; border-collapse: collapse; margin-top: 15px; }");
        html.append("th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }");
        html.append("th { background-color: #f3f4f6; }");
        html.append(".risk-high { color: #dc2626; font-weight: bold; }");
        html.append(".risk-med { color: #d97706; font-weight: bold; }");
        html.append(".risk-low { color: #16a34a; font-weight: bold; }");
        html.append(".footer { margin-top: 50px; font-size: 0.875rem; color: #6b7280; border-top: 1px solid #ddd; padding-top: 10px; }");
        html.append("</style></head><body>");

        html.append("<h1>INVESTIGATION SUMMARY REPORT</h1>");
        html.append("<p><strong>Case ID:</strong> ").append(currentCase.getCaseId()).append("</p>");
        html.append("<p><strong>Title:</strong> ").append(currentCase.getTitle()).append("</p>");
        html.append("<p><strong>Status:</strong> ").append(currentCase.getStatus()).append("</p>");
        html.append("<p><strong>Priority:</strong> ").append(currentCase.getPriority()).append("</p>");
        html.append("<p><strong>Assigned Officer:</strong> ").append(currentCase.getAssignedOfficer() != null ? currentCase.getAssignedOfficer().getUsername() : "Unassigned").append("</p>");
        html.append("<p><strong>Description:</strong> ").append(currentCase.getDescription()).append("</p>");

        html.append("<h2>SUSPECT PROFILES</h2>");
        if (suspects.isEmpty()) {
            html.append("<p>No suspect profiles connected yet.</p>");
        } else {
            html.append("<table><tr><th>Name</th><th>Alias</th><th>Phone</th><th>Email</th><th>Username</th><th>Risk Score</th></tr>");
            for (Suspect s : suspects) {
                String riskClass = s.getRiskScore() >= 70 ? "risk-high" : (s.getRiskScore() >= 40 ? "risk-med" : "risk-low");
                html.append("<tr>");
                html.append("<td>").append(s.getName()).append("</td>");
                html.append("<td>").append(s.getAlias() != null ? s.getAlias() : "N/A").append("</td>");
                html.append("<td>").append(s.getPhone() != null ? s.getPhone() : "N/A").append("</td>");
                html.append("<td>").append(s.getEmail() != null ? s.getEmail() : "N/A").append("</td>");
                html.append("<td>").append(s.getUsername() != null ? s.getUsername() : "N/A").append("</td>");
                html.append("<td><span class='").append(riskClass).append("'>").append(s.getRiskScore()).append("%</span></td>");
                html.append("</tr>");
            }
            html.append("</table>");
        }

        html.append("<h2>EVIDENCE RECORD</h2>");
        if (evidenceList.isEmpty()) {
            html.append("<p>No evidence files uploaded yet.</p>");
        } else {
            html.append("<table><tr><th>Filename</th><th>Type</th><th>Status</th><th>Uploaded At</th></tr>");
            for (Evidence e : evidenceList) {
                html.append("<tr>");
                html.append("<td>").append(e.getFileName()).append("</td>");
                html.append("<td>").append(e.getFileType()).append("</td>");
                html.append("<td>").append(e.getStatus()).append("</td>");
                html.append("<td>").append(e.getUploadedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append("</td>");
                html.append("</tr>");
            }
            html.append("</table>");
        }

        html.append("<div class='footer'>");
        html.append("<p>Report compiled by <strong>").append(principal.getName()).append("</strong> on ").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append(".</p>");
        html.append("<p>CONFIDENTIAL & LAW ENFORCEMENT SENSITIVE. Chain of custody is audited.</p>");
        html.append("</div></body></html>");

        try {
            // Write to physical file in uploads folder
            String uniqueReportName = "Report_" + currentCase.getCaseId() + "_" + System.currentTimeMillis() + ".html";
            File uploadsDir = new File("uploads");
            if (!uploadsDir.exists()) {
                uploadsDir.mkdirs();
            }
            File reportFile = new File(uploadsDir, uniqueReportName);
            try (FileWriter writer = new FileWriter(reportFile)) {
                writer.write(html.toString());
            }

            Report report = Report.builder()
                    .associatedCase(currentCase)
                    .title("Case Summary - " + currentCase.getCaseId() + " (" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")) + ")")
                    .filePath("/uploads/" + uniqueReportName)
                    .generatedBy(currentUser)
                    .build();

            Report savedReport = reportRepository.save(report);

            // Audit
            auditLogRepository.save(AuditLog.builder()
                    .user(currentUser)
                    .action("GENERATE_REPORT")
                    .target("Report " + savedReport.getTitle() + " for case " + currentCase.getCaseId())
                    .build());

            return ResponseEntity.ok(savedReport);

        } catch (IOException e) {
            return ResponseEntity.status(500).body("Error creating report file: " + e.getMessage());
        }
    }
}
