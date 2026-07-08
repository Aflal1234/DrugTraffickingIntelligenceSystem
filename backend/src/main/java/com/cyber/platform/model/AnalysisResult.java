package com.cyber.platform.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "analysis_results")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalysisResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "evidence_id", nullable = false)
    private Evidence evidence;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "suspect_id")
    private Suspect suspect;

    @Column(name = "ocr_text", columnDefinition = "TEXT")
    private String ocrText;

    @Column(name = "extracted_entities", columnDefinition = "TEXT")
    private String extractedEntities; // JSON representation of extracted phone numbers, usernames, wallets, locations

    @Column(name = "detected_keywords", columnDefinition = "TEXT")
    private String detectedKeywords; // JSON representation of flagged keywords/terms

    @Column(name = "risk_score")
    private Integer riskScore = 0;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "analyzed_at")
    private LocalDateTime analyzedAt;

    @PrePersist
    protected void onCreate() {
        analyzedAt = LocalDateTime.now();
    }
}
