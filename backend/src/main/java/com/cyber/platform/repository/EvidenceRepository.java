package com.cyber.platform.repository;

import com.cyber.platform.model.Evidence;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EvidenceRepository extends JpaRepository<Evidence, Long> {
    List<Evidence> findByAssociatedCaseId(Long caseId);
    List<Evidence> findByAssociatedCaseCaseId(String caseId);
    List<Evidence> findByAssociatedSuspectId(Long suspectId);
}
