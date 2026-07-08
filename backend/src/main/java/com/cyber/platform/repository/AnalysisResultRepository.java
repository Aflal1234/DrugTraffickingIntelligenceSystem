package com.cyber.platform.repository;

import com.cyber.platform.model.AnalysisResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface AnalysisResultRepository extends JpaRepository<AnalysisResult, Long> {
    Optional<AnalysisResult> findByEvidenceId(Long evidenceId);
    List<AnalysisResult> findBySuspectId(Long suspectId);
}
