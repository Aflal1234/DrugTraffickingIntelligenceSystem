package com.cyber.platform.controller;

import com.cyber.platform.model.Connection;
import com.cyber.platform.repository.ConnectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/connections")
@RequiredArgsConstructor
@CrossOrigin
public class ConnectionController {

    private final ConnectionRepository connectionRepository;

    @GetMapping("/case/{caseId}")
    public List<Connection> getConnectionsByCase(@PathVariable String caseId) {
        return connectionRepository.findByAssociatedCaseCaseId(caseId);
    }
}
