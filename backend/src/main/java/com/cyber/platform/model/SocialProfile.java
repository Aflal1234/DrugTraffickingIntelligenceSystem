package com.cyber.platform.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "social_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SocialProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "suspect_id", nullable = false)
    private Suspect suspect;

    @Column(nullable = false)
    private String username;

    @Column(nullable = false)
    private String platform; // TELEGRAM, INSTAGRAM, WHATSAPP, DISCORD, REDDIT

    @Column(name = "profile_photo_url")
    private String profilePhotoUrl;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "public_posts_count")
    private Integer publicPostsCount = 0;

    @Column(name = "risk_level")
    private String riskLevel = "LOW"; // LOW, MEDIUM, HIGH

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
