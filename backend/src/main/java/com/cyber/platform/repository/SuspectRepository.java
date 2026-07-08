package com.cyber.platform.repository;

import com.cyber.platform.model.Suspect;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SuspectRepository extends JpaRepository<Suspect, Long> {
    List<Suspect> findByAssociatedCaseId(Long caseId);
    List<Suspect> findByAssociatedCaseCaseId(String caseId);
    long countByRiskScoreGreaterThanEqual(Integer score);
}
