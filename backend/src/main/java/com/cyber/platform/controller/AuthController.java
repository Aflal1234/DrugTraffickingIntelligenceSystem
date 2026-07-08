package com.cyber.platform.controller;

import com.cyber.platform.config.JwtUtil;
import com.cyber.platform.model.Role;
import com.cyber.platform.model.User;
import com.cyber.platform.repository.RoleRepository;
import com.cyber.platform.repository.UserRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Invalid username or password");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(err);
        }

        final UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        final String jwt = jwtUtil.generateToken(userDetails);

        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("User record discrepancy");
        }
        User user = userOpt.get();

        Map<String, Object> response = new HashMap<>();
        response.put("token", jwt);
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole().getName());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/seed")
    public ResponseEntity<String> seed() {
        if (roleRepository.count() == 0) {
            Role adminRole = roleRepository.save(Role.builder().name("ROLE_ADMIN").build());
            Role officerRole = roleRepository.save(Role.builder().name("ROLE_INVESTIGATOR").build());

            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .email("admin@cybercrime.gov")
                    .role(adminRole)
                    .enabled(true)
                    .build();
            userRepository.save(admin);

            User officer = User.builder()
                    .username("aflal")
                    .password(passwordEncoder.encode("aflal123"))
                    .email("aflal@cybercrime.gov")
                    .role(officerRole)
                    .enabled(true)
                    .build();
            userRepository.save(officer);

            return ResponseEntity.ok("Database seeded successfully with roles and admin/officer users.");
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Database is already seeded.");
    }

    @Data
    public static class LoginRequest {
        private String username;
        private String password;
    }
}
