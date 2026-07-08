package com.cyber.platform.repository;

import com.cyber.platform.model.Case;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface CaseRepository extends JpaRepository<Case, Long> {
    Optional<Case> findByCaseId(String caseId);
    long countByStatus(String status);
    long countByPriority(String priority);
}
