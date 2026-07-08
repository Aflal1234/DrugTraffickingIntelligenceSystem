package com.cyber.platform.controller;

import com.cyber.platform.model.Alert;
import com.cyber.platform.repository.AlertRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
@CrossOrigin
public class AlertController {

    private final AlertRepository alertRepository;

    @GetMapping
    public List<Alert> getAllAlerts() {
        return alertRepository.findAll();
    }

    @GetMapping("/case/{caseId}")
    public List<Alert> getAlertsByCase(@PathVariable String caseId) {
        return alertRepository.findByAssociatedCaseCaseId(caseId);
    }

    @GetMapping("/active")
    public List<Alert> getActiveAlerts() {
        return alertRepository.findByIsResolvedFalse();
    }

    @GetMapping("/recent")
    public List<Alert> getRecentAlerts() {
        return alertRepository.findTop5ByOrderByCreatedAtDesc();
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<?> resolveAlert(@PathVariable Long id) {
        return alertRepository.findById(id).map(alert -> {
            alert.setResolved(true);
            return ResponseEntity.ok(alertRepository.save(alert));
        }).orElse(ResponseEntity.notFound().build());
    }
}
