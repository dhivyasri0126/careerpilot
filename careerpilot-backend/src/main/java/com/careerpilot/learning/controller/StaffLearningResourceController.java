package com.careerpilot.learning.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.learning.dto.LearningResourceDto;
import com.careerpilot.learning.dto.LearningResourceRequest;
import com.careerpilot.learning.service.LearningResourceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/staff/learning-resources")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
public class StaffLearningResourceController {

    private final LearningResourceService learningResourceService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<LearningResourceDto> create(
            Authentication authentication,
            @Valid @RequestBody LearningResourceRequest request) {
        User user = getUser(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(learningResourceService.create(user.getId(), request));
    }

    @PutMapping("/{resourceId}")
    public ResponseEntity<LearningResourceDto> update(
            Authentication authentication,
            @PathVariable Long resourceId,
            @Valid @RequestBody LearningResourceRequest request) {
        User user = getUser(authentication);
        return ResponseEntity.ok(learningResourceService.update(
                user.getId(),
                isSuperAdmin(user),
                resourceId,
                request
        ));
    }

    @DeleteMapping("/{resourceId}")
    public ResponseEntity<Map<String, String>> delete(
            Authentication authentication,
            @PathVariable Long resourceId) {
        User user = getUser(authentication);
        learningResourceService.delete(user.getId(), isSuperAdmin(user), resourceId);
        return ResponseEntity.ok(Map.of("message", "Learning resource deleted"));
    }

    private User getUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user was not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
