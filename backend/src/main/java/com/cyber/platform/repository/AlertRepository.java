package com.cyber.platform.repository;

import com.cyber.platform.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByAssociatedCaseId(Long caseId);
    List<Alert> findByAssociatedCaseCaseId(String caseId);
    List<Alert> findByIsResolvedFalse();
    List<Alert> findTop5ByOrderByCreatedAtDesc();
}
