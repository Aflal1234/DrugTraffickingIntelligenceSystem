package com.cyber.platform.controller;

import com.cyber.platform.model.Suspect;
import com.cyber.platform.model.Case;
import com.cyber.platform.model.Connection;
import com.cyber.platform.model.SocialProfile;
import com.cyber.platform.model.AuditLog;
import com.cyber.platform.repository.SuspectRepository;
import com.cyber.platform.repository.CaseRepository;
import com.cyber.platform.repository.ConnectionRepository;
import com.cyber.platform.repository.SocialProfileRepository;
import com.cyber.platform.repository.AuditLogRepository;
import com.cyber.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/suspects")
@RequiredArgsConstructor
@CrossOrigin
public class SuspectController {

    private final SuspectRepository suspectRepository;
    private final CaseRepository caseRepository;
    private final ConnectionRepository connectionRepository;
    private final SocialProfileRepository socialProfileRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @GetMapping
    public List<Suspect> getAllSuspects() {
        return suspectRepository.findAll();
    }

    @GetMapping("/case/{caseId}")
    public List<Suspect> getSuspectsByCase(@PathVariable String caseId) {
        return suspectRepository.findByAssociatedCaseCaseId(caseId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Suspect> getSuspectById(@PathVariable Long id) {
        return suspectRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createSuspect(@RequestBody Suspect suspectData, Principal principal) {
        Optional<Case> caseOpt = caseRepository.findById(suspectData.getAssociatedCase().getId());
        if (caseOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Associated case not found");
        }
        suspectData.setAssociatedCase(caseOpt.get());
        Suspect savedSuspect = suspectRepository.save(suspectData);

        // Auto-generate relationships in Connection table
        String suspectNodeId = "suspect_" + savedSuspect.getId();
        Case c = savedSuspect.getAssociatedCase();

        // Connect Suspect to Case
        connectionRepository.save(Connection.builder()
                .associatedCase(c)
                .sourceId(suspectNodeId)
                .sourceType("SUSPECT")
                .targetId("case_" + c.getId())
                .targetType("CASE")
                .connectionType("SUSPECT_OF")
                .description(savedSuspect.getName() + " is a suspect in case " + c.getCaseId())
                .weight(2)
                .build());

        // Connect Phone if present
        if (savedSuspect.getPhone() != null && !savedSuspect.getPhone().isBlank()) {
            connectionRepository.save(Connection.builder()
                    .associatedCase(c)
                    .sourceId(suspectNodeId)
                    .sourceType("SUSPECT")
                    .targetId(savedSuspect.getPhone().trim())
                    .targetType("PHONE")
                    .connectionType("HAS_PHONE")
                    .description(savedSuspect.getName() + " has phone number " + savedSuspect.getPhone())
                    .weight(1)
                    .build());
        }

        // Connect Email if present
        if (savedSuspect.getEmail() != null && !savedSuspect.getEmail().isBlank()) {
            connectionRepository.save(Connection.builder()
                    .associatedCase(c)
                    .sourceId(suspectNodeId)
                    .sourceType("SUSPECT")
                    .targetId(savedSuspect.getEmail().trim())
                    .targetType("EMAIL")
                    .connectionType("HAS_EMAIL")
                    .description(savedSuspect.getName() + " uses email " + savedSuspect.getEmail())
                    .weight(1)
                    .build());
        }

        // Audit Log
        auditLogRepository.save(AuditLog.builder()
                .user(userRepository.findByUsername(principal.getName()).orElse(null))
                .action("ADD_SUSPECT")
                .target("Suspect " + savedSuspect.getName() + " linked to Case " + c.getCaseId())
                .build());

        return ResponseEntity.ok(savedSuspect);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateSuspect(@PathVariable Long id, @RequestBody Suspect suspectData, Principal principal) {
        return suspectRepository.findById(id).map(existingSuspect -> {
            existingSuspect.setName(suspectData.getName());
            existingSuspect.setAlias(suspectData.getAlias());
            existingSuspect.setPhone(suspectData.getPhone());
            existingSuspect.setEmail(suspectData.getEmail());
            existingSuspect.setUsername(suspectData.getUsername());
            existingSuspect.setRiskScore(suspectData.getRiskScore());
            existingSuspect.setKnownLocations(suspectData.getKnownLocations());
            existingSuspect.setPhotoUrl(suspectData.getPhotoUrl());

            Suspect savedSuspect = suspectRepository.save(existingSuspect);

            // Re-evaluate connections for this suspect (could clear old ones and re-insert)
            String suspectNodeId = "suspect_" + savedSuspect.getId();
            Case c = savedSuspect.getAssociatedCase();

            // Clear old non-permanent phone/email connections
            List<Connection> existingConns = connectionRepository.findBySourceIdOrTargetId(suspectNodeId, suspectNodeId);
            for (Connection conn : existingConns) {
                if (conn.getConnectionType().equals("HAS_PHONE") || conn.getConnectionType().equals("HAS_EMAIL")) {
                    connectionRepository.delete(conn);
                }
            }

            // Insert phone connection
            if (savedSuspect.getPhone() != null && !savedSuspect.getPhone().isBlank()) {
                connectionRepository.save(Connection.builder()
                        .associatedCase(c)
                        .sourceId(suspectNodeId)
                        .sourceType("SUSPECT")
                        .targetId(savedSuspect.getPhone().trim())
                        .targetType("PHONE")
                        .connectionType("HAS_PHONE")
                        .description(savedSuspect.getName() + " has phone number " + savedSuspect.getPhone())
                        .weight(1)
                        .build());
            }

            // Insert email connection
            if (savedSuspect.getEmail() != null && !savedSuspect.getEmail().isBlank()) {
                connectionRepository.save(Connection.builder()
                        .associatedCase(c)
                        .sourceId(suspectNodeId)
                        .sourceType("SUSPECT")
                        .targetId(savedSuspect.getEmail().trim())
                        .targetType("EMAIL")
                        .connectionType("HAS_EMAIL")
                        .description(savedSuspect.getName() + " uses email " + savedSuspect.getEmail())
                        .weight(1)
                        .build());
            }

            // Audit Log
            auditLogRepository.save(AuditLog.builder()
                    .user(userRepository.findByUsername(principal.getName()).orElse(null))
                    .action("UPDATE_SUSPECT")
                    .target("Suspect " + savedSuspect.getName() + " of Case " + c.getCaseId())
                    .build());

            return ResponseEntity.ok(savedSuspect);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSuspect(@PathVariable Long id, Principal principal) {
        return suspectRepository.findById(id).map(existingSuspect -> {
            suspectRepository.delete(existingSuspect);

            // Audit Log
            auditLogRepository.save(AuditLog.builder()
                    .user(userRepository.findByUsername(principal.getName()).orElse(null))
                    .action("DELETE_SUSPECT")
                    .target("Suspect " + existingSuspect.getName() + " of Case " + existingSuspect.getAssociatedCase().getCaseId())
                    .build());

            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/social")
    public List<SocialProfile> getSocialProfiles(@PathVariable Long id) {
        return socialProfileRepository.findBySuspectId(id);
    }

    @PostMapping("/{id}/social")
    public ResponseEntity<?> addSocialProfile(@PathVariable Long id, @RequestBody SocialProfile profile, Principal principal) {
        return suspectRepository.findById(id).map(suspect -> {
            profile.setSuspect(suspect);
            SocialProfile savedProfile = socialProfileRepository.save(profile);

            // Connect Suspect to Social Profile Node
            String suspectNodeId = "suspect_" + suspect.getId();
            String profileNodeId = "profile_" + savedProfile.getId();

            connectionRepository.save(Connection.builder()
                    .associatedCase(suspect.getAssociatedCase())
                    .sourceId(suspectNodeId)
                    .sourceType("SUSPECT")
                    .targetId(profileNodeId)
                    .targetType(savedProfile.getPlatform())
                    .connectionType("HAS_PROFILE")
                    .description(suspect.getName() + " uses " + savedProfile.getPlatform() + " username " + savedProfile.getUsername())
                    .weight(2)
                    .build());

            // Audit Log
            auditLogRepository.save(AuditLog.builder()
                    .user(userRepository.findByUsername(principal.getName()).orElse(null))
                    .action("ADD_SOCIAL_PROFILE")
                    .target("Platform profile " + savedProfile.getPlatform() + ":" + savedProfile.getUsername() + " linked to Suspect " + suspect.getName())
                    .build());

            return ResponseEntity.ok(savedProfile);
        }).orElse(ResponseEntity.notFound().build());
    }
}
