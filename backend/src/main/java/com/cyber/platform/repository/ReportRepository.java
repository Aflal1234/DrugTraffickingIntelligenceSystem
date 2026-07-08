package com.cyber.platform.repository;

import com.cyber.platform.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByAssociatedCaseId(Long caseId);
    List<Report> findByAssociatedCaseCaseId(String caseId);
}
