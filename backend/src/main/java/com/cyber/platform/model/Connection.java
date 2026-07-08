package com.cyber.platform.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "connections")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Connection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "case_id", nullable = false)
    private Case associatedCase;

    @Column(name = "source_id", nullable = false)
    private String sourceId;

    @Column(name = "source_type", nullable = false)
    private String sourceType; // SUSPECT, PHONE, TELEGRAM, INSTAGRAM, EMAIL, WALLET, EVIDENCE, CASE

    @Column(name = "target_id", nullable = false)
    private String targetId;

    @Column(name = "target_type", nullable = false)
    private String targetType;

    @Column(name = "connection_type", nullable = false)
    private String connectionType; // HAS_PHONE, REUSED_USERNAME, HAS_WALLET, LOGGED_IN, TRANSACTED_WITH

    private Integer weight = 1;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
