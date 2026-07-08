package com.cyber.platform.repository;

import com.cyber.platform.model.SocialProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SocialProfileRepository extends JpaRepository<SocialProfile, Long> {
    List<SocialProfile> findBySuspectId(Long suspectId);
    List<SocialProfile> findByUsernameIgnoreCase(String username);
    List<SocialProfile> findByPlatformIgnoreCaseAndUsernameIgnoreCase(String platform, String username);
}
