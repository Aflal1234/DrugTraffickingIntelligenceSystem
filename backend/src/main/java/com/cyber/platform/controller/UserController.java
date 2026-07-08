package com.cyber.platform.controller;

import com.cyber.platform.model.User;
import com.cyber.platform.model.Role;
import com.cyber.platform.repository.UserRepository;
import com.cyber.platform.repository.RoleRepository;
import com.cyber.platform.repository.AuditLogRepository;
import com.cyber.platform.model.AuditLog;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin
public class UserController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogRepository auditLogRepository;

    @GetMapping("/profile")
    public ResponseEntity<?> getUserProfile(Principal principal) {
        return userRepository.findByUsername(principal.getName())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> createUser(@RequestBody UserCreationRequest request, Principal principal) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Username already exists");
        }

        Optional<Role> roleOpt = roleRepository.findByName(request.getRoleName());
        if (roleOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Role not found");
        }

        User newUser = User.builder()
                .username(request.getUsername().trim())
                .password(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail().trim())
                .role(roleOpt.get())
                .enabled(true)
                .build();

        User savedUser = userRepository.save(newUser);

        // Audit Log
        User adminUser = userRepository.findByUsername(principal.getName()).orElse(null);
        auditLogRepository.save(AuditLog.builder()
                .user(adminUser)
                .action("CREATE_USER")
                .target("Created investigator account: " + savedUser.getUsername() + " (" + request.getRoleName() + ")")
                .build());

        return ResponseEntity.ok(savedUser);
    }

    @PutMapping("/{id}/role")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id, @RequestParam String roleName) {
        return userRepository.findById(id).map(user -> {
            Optional<Role> roleOpt = roleRepository.findByName(roleName);
            if (roleOpt.isEmpty()) {
                return ResponseEntity.badRequest().body("Role not found");
            }
            user.setRole(roleOpt.get());
            return ResponseEntity.ok(userRepository.save(user));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/toggle-status")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> toggleUserStatus(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            user.setEnabled(!user.isEnabled());
            return ResponseEntity.ok(userRepository.save(user));
        }).orElse(ResponseEntity.notFound().build());
    }

    @lombok.Data
    public static class UserCreationRequest {
        private String username;
        private String password;
        private String email;
        private String roleName;
    }
}
