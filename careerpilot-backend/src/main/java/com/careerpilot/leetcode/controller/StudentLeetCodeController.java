package com.careerpilot.leetcode.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.*;
import com.careerpilot.leetcode.service.LeetCodeProgressSyncService;
import com.careerpilot.leetcode.service.StudentLeetCodeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/students/leetcode")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
public class StudentLeetCodeController {

    private final StudentLeetCodeService studentLeetCodeService;
    private final LeetCodeProgressSyncService progressSyncService;
    private final UserRepository userRepository;

    @GetMapping("/profile")
    public ResponseEntity<StudentLeetCodeProfileDto> getMyProfile(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(studentLeetCodeService.getMyProfile(user.getId()));
    }

    @PostMapping("/profile")
    public ResponseEntity<StudentLeetCodeProfileDto> submitOrUpdateProfile(
            Authentication authentication,
            @Valid @RequestBody LeetCodeProfileSubmissionRequest request) {

        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(studentLeetCodeService.submitOrUpdateProfile(user.getId(), request));
    }

    @GetMapping("/snapshots")
    public ResponseEntity<List<LeetCodeProgressSnapshotDto>> getMySnapshots(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(studentLeetCodeService.getMySnapshots(user.getId()));
    }

    @PostMapping("/sync")
    public ResponseEntity<LeetCodeProgressSnapshotDto> syncMyProgress(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(progressSyncService.syncStudentProgress(user.getId()));
    }

    private User getUserFromAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
}
