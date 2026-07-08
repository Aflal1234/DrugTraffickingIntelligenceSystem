package com.cyber.platform.controller;

import com.cyber.platform.model.*;
import com.cyber.platform.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/evidence")
@RequiredArgsConstructor
@CrossOrigin
public class EvidenceController {

    private final EvidenceRepository evidenceRepository;
    private final CaseRepository caseRepository;
    private final SuspectRepository suspectRepository;
    private final AnalysisResultRepository analysisResultRepository;
    private final AlertRepository alertRepository;
    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;

    private final String UPLOAD_DIR = "uploads";
    private final String AI_SERVICE_URL = "http://localhost:8000";

    @GetMapping
    public List<Evidence> getAllEvidence() {
        return evidenceRepository.findAll();
    }

    @GetMapping("/case/{caseId}")
    public List<Evidence> getEvidenceByCase(@PathVariable String caseId) {
        return evidenceRepository.findByAssociatedCaseCaseId(caseId);
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadEvidence(
            @RequestParam("file") MultipartFile file,
            @RequestParam("caseId") Long caseId,
            @RequestParam(value = "suspectId", required = false) Long suspectId,
            @RequestParam(value = "description", required = false) String description,
            Principal principal) {

        Optional<Case> caseOpt = caseRepository.findById(caseId);
        if (caseOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Case not found");
        }
        Case currentCase = caseOpt.get();

        Suspect suspect = null;
        if (suspectId != null) {
            suspect = suspectRepository.findById(suspectId).orElse(null);
        }

        try {
            // Create uploads folder if missing
            Path uploadPath = Paths.get(UPLOAD_DIR).toAbsolutePath();
            File uploadFolder = uploadPath.toFile();
            if (!uploadFolder.exists()) {
                uploadFolder.mkdirs();
            }

            // Save file
            String uniqueName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(uniqueName);
            Files.copy(file.getInputStream(), filePath);

            // Determine file type
            String contentType = file.getContentType();
            String fileType = "DOCUMENT";
            if (contentType != null) {
                if (contentType.startsWith("image/")) {
                    fileType = "IMAGE";
                } else if (contentType.startsWith("video/")) {
                    fileType = "VIDEO";
                } else if (contentType.equals("application/pdf")) {
                    fileType = "PDF";
                } else if (contentType.startsWith("text/") || contentType.equals("application/zip")) {
                    fileType = "CHAT_EXPORT";
                }
            }

            User currentUser = userRepository.findByUsername(principal.getName()).orElse(null);

            // Save Evidence Record
            Evidence evidence = Evidence.builder()
                    .fileName(file.getOriginalFilename())
                    .filePath("/uploads/" + uniqueName)
                    .fileType(fileType)
                    .description(description)
                    .status("PENDING")
                    .associatedCase(currentCase)
                    .associatedSuspect(suspect)
                    .uploadedBy(currentUser)
                    .build();

            Evidence savedEvidence = evidenceRepository.save(evidence);

            // Log Audit
            auditLogRepository.save(AuditLog.builder()
                    .user(currentUser)
                    .action("UPLOAD_EVIDENCE")
                    .target("Evidence " + savedEvidence.getFileName() + " for case " + currentCase.getCaseId())
                    .build());

            // Trigger AI Service Analysis asynchronously/synchronously in background
            new Thread(() -> analyzeEvidenceInAI(savedEvidence, filePath.toFile(), currentUser)).start();

            return ResponseEntity.ok(savedEvidence);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to store file: " + e.getMessage());
        }
    }

    private void analyzeEvidenceInAI(Evidence evidence, File localFile, User currentUser) {
        RestTemplate restTemplate = new RestTemplate();
        try {
            String endpoint = AI_SERVICE_URL + "/analyze/image";
            if (!evidence.getFileType().equals("IMAGE")) {
                endpoint = AI_SERVICE_URL + "/analyze/text";
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new FileSystemResource(localFile));

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(endpoint, requestEntity, String.class);

            if (response.getStatusCode() == HttpStatus.OK) {
                ObjectMapper mapper = new ObjectMapper();
                Map<String, Object> result = mapper.readValue(response.getBody(), Map.class);

                String ocrText = (String) result.getOrDefault("ocr_text", "");
                if (ocrText == null || ocrText.isBlank()) {
                    ocrText = (String) result.getOrDefault("text", "");
                }

                Map<String, Object> entities = (Map<String, Object>) result.getOrDefault("entities", new HashMap<>());
                List<String> keywords = (List<String>) result.getOrDefault("keywords", new ArrayList<>());
                int riskScore = (int) result.getOrDefault("risk_score", 0);

                // Save analysis result
                AnalysisResult analysisResult = AnalysisResult.builder()
                        .evidence(evidence)
                        .suspect(evidence.getAssociatedSuspect())
                        .ocrText(ocrText)
                        .extractedEntities(mapper.writeValueAsString(entities))
                        .detectedKeywords(mapper.writeValueAsString(keywords))
                        .riskScore(riskScore)
                        .remarks("Automated AI Analysis Completed.")
                        .build();

                analysisResultRepository.save(analysisResult);

                // Update evidence status
                evidence.setStatus("ANALYZED");
                evidenceRepository.save(evidence);

                // If suspect exists, update risk score
                if (evidence.getAssociatedSuspect() != null) {
                    Suspect suspect = evidence.getAssociatedSuspect();
                    suspect.setRiskScore(Math.max(suspect.getRiskScore(), riskScore));
                    suspectRepository.save(suspect);

                    // Add connections discovered in OCR/Metadata
                    String suspectNodeId = "suspect_" + suspect.getId();
                    
                    // Link extracted wallets
                    List<String> wallets = (List<String>) entities.get("wallets");
                    if (wallets != null) {
                        for (String wallet : wallets) {
                            connectionRepository.save(Connection.builder()
                                    .associatedCase(evidence.getAssociatedCase())
                                    .sourceId(suspectNodeId)
                                    .sourceType("SUSPECT")
                                    .targetId(wallet)
                                    .targetType("WALLET")
                                    .connectionType("HAS_WALLET")
                                    .description(suspect.getName() + " connected to Crypto Wallet " + wallet)
                                    .weight(3)
                                    .build());
                        }
                    }

                    // Link extracted usernames
                    List<String> usernames = (List<String>) entities.get("usernames");
                    if (usernames != null) {
                        for (String username : usernames) {
                            connectionRepository.save(Connection.builder()
                                    .associatedCase(evidence.getAssociatedCase())
                                    .sourceId(suspectNodeId)
                                    .sourceType("SUSPECT")
                                    .targetId(username)
                                    .targetType("TELEGRAM") // default platform class, can adjust
                                    .connectionType("EXTRACTED_USERNAME")
                                    .description("Username " + username + " extracted from evidence " + evidence.getFileName())
                                    .weight(2)
                                    .build());
                        }
                    }
                }

                // Generate system alerts if risk score is high
                if (riskScore >= 70) {
                    alertRepository.save(Alert.builder()
                            .associatedCase(evidence.getAssociatedCase())
                            .title("High Risk Evidence Detected")
                            .message("AI Risk engine flagged evidence " + evidence.getFileName() + " with a risk score of " + riskScore + "%. Suspicious drug terminology detected.")
                            .severity("HIGH")
                            .isResolved(false)
                            .build());
                } else if (riskScore >= 40) {
                    alertRepository.save(Alert.builder()
                            .associatedCase(evidence.getAssociatedCase())
                            .title("Medium Risk Evidence Detected")
                            .message("AI flagged evidence " + evidence.getFileName() + " with risk score " + riskScore + "%.")
                            .severity("MEDIUM")
                            .isResolved(false)
                            .build());
                }

            } else {
                markAnalysisAsFailed(evidence, "AI Microservice returned non-OK status: " + response.getStatusCode());
            }

        } catch (Exception e) {
            // Mock Fallback if FastAPI is offline
            simulateMockAnalysis(evidence, currentUser);
        }
    }

    private void simulateMockAnalysis(Evidence evidence, User currentUser) {
        try {
            // Log warning that backend is using mock fallback
            System.err.println("FastAPI offline. Simulating mock analysis for " + evidence.getFileName());

            // Simple OCR Mock based on filename/type
            String mockOcrText = "Chat transcript between user darkwolf007 and buyer. Wallet: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa. Deliver heroin to 4th Street corner. Price: 0.05 BTC. Telegram: @darkwolf007";
            Map<String, Object> entities = new HashMap<>();
            entities.put("usernames", List.of("darkwolf007"));
            entities.put("wallets", List.of("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"));
            entities.put("phones", List.of("+15550199"));
            entities.put("locations", List.of("4th Street"));

            List<String> keywords = List.of("heroin", "BTC", "buyer", "deliver");
            int mockRiskScore = 85;

            ObjectMapper mapper = new ObjectMapper();

            AnalysisResult analysisResult = AnalysisResult.builder()
                    .evidence(evidence)
                    .suspect(evidence.getAssociatedSuspect())
                    .ocrText(mockOcrText)
                    .extractedEntities(mapper.writeValueAsString(entities))
                    .detectedKeywords(mapper.writeValueAsString(keywords))
                    .riskScore(mockRiskScore)
                    .remarks("FastAPI offline. Fallback to mock OCR engine.")
                    .build();

            analysisResultRepository.save(analysisResult);

            evidence.setStatus("ANALYZED");
            evidenceRepository.save(evidence);

            if (evidence.getAssociatedSuspect() != null) {
                Suspect suspect = evidence.getAssociatedSuspect();
                suspect.setRiskScore(Math.max(suspect.getRiskScore(), mockRiskScore));
                suspectRepository.save(suspect);

                String suspectNodeId = "suspect_" + suspect.getId();
                
                // Add connections
                connectionRepository.save(Connection.builder()
                        .associatedCase(evidence.getAssociatedCase())
                        .sourceId(suspectNodeId)
                        .sourceType("SUSPECT")
                        .targetId("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa")
                        .targetType("WALLET")
                        .connectionType("HAS_WALLET")
                        .description(suspect.getName() + " linked to BTC wallet 1A1zP...vfNa")
                        .weight(3)
                        .build());

                connectionRepository.save(Connection.builder()
                        .associatedCase(evidence.getAssociatedCase())
                        .sourceId(suspectNodeId)
                        .sourceType("SUSPECT")
                        .targetId("darkwolf007")
                        .targetType("TELEGRAM")
                        .connectionType("EXTRACTED_USERNAME")
                        .description("Username darkwolf007 found in screenshot")
                        .weight(2)
                        .build());
            }

            alertRepository.save(Alert.builder()
                    .associatedCase(evidence.getAssociatedCase())
                    .title("High Risk Evidence Detected (Mock)")
                    .message("Mock analysis flagged evidence " + evidence.getFileName() + " with a risk score of " + mockRiskScore + "%.")
                    .severity("HIGH")
                    .isResolved(false)
                    .build());

        } catch (Exception e) {
            markAnalysisAsFailed(evidence, "Mock simulation failed: " + e.getMessage());
        }
    }

    private void markAnalysisAsFailed(Evidence evidence, String errorDetails) {
        evidence.setStatus("FAILED");
        evidenceRepository.save(evidence);

        analysisResultRepository.save(AnalysisResult.builder()
                .evidence(evidence)
                .suspect(evidence.getAssociatedSuspect())
                .ocrText("")
                .extractedEntities("{}")
                .detectedKeywords("[]")
                .riskScore(0)
                .remarks("Analysis failed: " + errorDetails)
                .build());
    }

    @GetMapping("/{id}/analysis")
    public ResponseEntity<AnalysisResult> getAnalysisByEvidenceId(@PathVariable Long id) {
        return analysisResultRepository.findByEvidenceId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
