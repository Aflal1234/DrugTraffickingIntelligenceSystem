package com.cyber.platform.repository;

import com.cyber.platform.model.Connection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConnectionRepository extends JpaRepository<Connection, Long> {
    List<Connection> findByAssociatedCaseId(Long caseId);
    List<Connection> findByAssociatedCaseCaseId(String caseId);
    List<Connection> findBySourceIdOrTargetId(String sourceId, String targetId);
}
