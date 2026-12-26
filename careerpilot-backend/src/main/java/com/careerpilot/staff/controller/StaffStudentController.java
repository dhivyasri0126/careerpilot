package com.careerpilot.staff.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.*;
import com.careerpilot.staff.dto.StaffStudentSummaryDto;
import com.careerpilot.staff.service.StaffService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/staff/students")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
public class StaffStudentController {

    private final StaffService staffService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<Page<StaffStudentSummaryDto>> getAssignedStudents(
            Authentication authentication,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer graduationYear,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").ascending());

        return ResponseEntity.ok(staffService.getAssignedStudents(user.getId(), isSuperAdmin, search, department, graduationYear, pageable));
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<StaffStudentSummaryDto> getStudentDetail(
            Authentication authentication,
            @PathVariable Long studentId) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(staffService.getStudentDetail(user.getId(), isSuperAdmin, studentId));
    }

    @PutMapping("/{studentId}/leetcode-profile/verify")
    public ResponseEntity<StudentLeetCodeProfileDto> verifyLeetCodeProfile(
            Authentication authentication,
            @PathVariable Long studentId,
            @Valid @RequestBody LeetCodeProfileVerificationRequest request) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(staffService.verifyStudentLeetCodeProfile(user.getId(), isSuperAdmin, studentId, request));
    }

    @PostMapping("/{studentId}/snapshots")
    public ResponseEntity<LeetCodeProgressSnapshotDto> recordProgressSnapshot(
            Authentication authentication,
            @PathVariable Long studentId,
            @Valid @RequestBody CreateProgressSnapshotRequest request) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(staffService.recordProgressSnapshot(user.getId(), isSuperAdmin, studentId, request));
    }

    @GetMapping("/{studentId}/snapshots")
    public ResponseEntity<List<LeetCodeProgressSnapshotDto>> getStudentSnapshots(
            Authentication authentication,
            @PathVariable Long studentId) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(staffService.getProgressSnapshots(user.getId(), isSuperAdmin, studentId));
    }

<<<<<<< HEAD
    @PostMapping("/{studentId}/leetcode/refresh")
    public ResponseEntity<StaffLeetCodeRefreshResponse> refreshStudentLeetCode(
            Authentication authentication,
            @PathVariable Long studentId) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(
                staffService.refreshStudentLeetCodeProgress(user.getId(), isSuperAdmin, studentId));
    }

    @GetMapping("/{studentId}/leetcode/activity")
    public ResponseEntity<List<LeetCodeSubmissionActivityDto>> getStudentLeetCodeActivity(
            Authentication authentication,
            @PathVariable Long studentId) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(
                staffService.getStudentLeetCodeActivity(user.getId(), isSuperAdmin, studentId));
    }

=======
>>>>>>> divya/main
    private User getUserFromAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
