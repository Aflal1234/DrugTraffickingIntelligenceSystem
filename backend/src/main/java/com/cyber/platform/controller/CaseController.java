package com.cyber.platform.controller;

import com.cyber.platform.model.Case;
import com.cyber.platform.model.User;
import com.cyber.platform.model.AuditLog;
import com.cyber.platform.repository.CaseRepository;
import com.cyber.platform.repository.UserRepository;
import com.cyber.platform.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/cases")
@RequiredArgsConstructor
@CrossOrigin
public class CaseController {

    private final CaseRepository caseRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;

    @GetMapping
    public List<Case> getAllCases() {
        return caseRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Case> getCaseById(@PathVariable Long id) {
        return caseRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createCase(@RequestBody Case caseData, Principal principal) {
        // Find assigned officer
        User officer = null;
        if (caseData.getAssignedOfficer() != null && caseData.getAssignedOfficer().getUsername() != null) {
            officer = userRepository.findByUsername(caseData.getAssignedOfficer().getUsername()).orElse(null);
        }
        
        if (officer == null) {
            officer = userRepository.findByUsername(principal.getName()).orElse(null);
        }

        // Auto-generate Case ID if missing
        if (caseData.getCaseId() == null || caseData.getCaseId().isBlank()) {
            caseData.setCaseId("INV-" + String.format("%05d", (int)(Math.random() * 100000)));
        }

        caseData.setAssignedOfficer(officer);
        Case savedCase = caseRepository.save(caseData);

        // Audit Log
        User currentUser = userRepository.findByUsername(principal.getName()).orElse(null);
        auditLogRepository.save(AuditLog.builder()
                .user(currentUser)
                .action("CREATE_CASE")
                .target("Case " + savedCase.getCaseId() + ": " + savedCase.getTitle())
                .build());

        return ResponseEntity.ok(savedCase);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCase(@PathVariable Long id, @RequestBody Case caseData, Principal principal) {
        return caseRepository.findById(id).map(existingCase -> {
            existingCase.setTitle(caseData.getTitle());
            existingCase.setDescription(caseData.getDescription());
            existingCase.setPriority(caseData.getPriority());
            existingCase.setStatus(caseData.getStatus());
            
            if (caseData.getAssignedOfficer() != null && caseData.getAssignedOfficer().getId() != null) {
                userRepository.findById(caseData.getAssignedOfficer().getId()).ifPresent(existingCase::setAssignedOfficer);
            }

            Case savedCase = caseRepository.save(existingCase);

            // Audit Log
            User currentUser = userRepository.findByUsername(principal.getName()).orElse(null);
            auditLogRepository.save(AuditLog.builder()
                    .user(currentUser)
                    .action("UPDATE_CASE")
                    .target("Case " + savedCase.getCaseId() + ": " + savedCase.getTitle())
                    .build());

            return ResponseEntity.ok(savedCase);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCase(@PathVariable Long id, Principal principal) {
        return caseRepository.findById(id).map(existingCase -> {
            caseRepository.delete(existingCase);

            // Audit Log
            User currentUser = userRepository.findByUsername(principal.getName()).orElse(null);
            auditLogRepository.save(AuditLog.builder()
                    .user(currentUser)
                    .action("DELETE_CASE")
                    .target("Case " + existingCase.getCaseId())
                    .build());

            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        Map<String, Object> stats = new HashMap<>();
        long total = caseRepository.count();
        long active = caseRepository.countByStatus("ACTIVE");
        long closed = caseRepository.countByStatus("CLOSED");
        long archived = caseRepository.countByStatus("ARCHIVED");

        long highPriority = caseRepository.countByPriority("HIGH");
        long mediumPriority = caseRepository.countByPriority("MEDIUM");
        long lowPriority = caseRepository.countByPriority("LOW");

        stats.put("totalCases", total);
        stats.put("activeCases", active);
        stats.put("closedCases", closed);
        stats.put("archivedCases", archived);
        stats.put("highPriority", highPriority);
        stats.put("mediumPriority", mediumPriority);
        stats.put("lowPriority", lowPriority);

        return ResponseEntity.ok(stats);
    }
}
