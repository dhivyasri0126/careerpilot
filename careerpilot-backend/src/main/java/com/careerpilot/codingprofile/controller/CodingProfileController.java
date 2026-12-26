package com.careerpilot.codingprofile.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.codingprofile.dto.*;
import com.careerpilot.codingprofile.service.CodingProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CodingProfileController {

    private final CodingProfileService codingProfileService;
    private final UserRepository userRepository;

    // ===== STUDENT ENDPOINTS =====

    @GetMapping("/students/coding-profiles")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<CodingProfileDto>> getMyProfiles(Authentication authentication) {
        User user = getUser(authentication);
        return ResponseEntity.ok(codingProfileService.getMyProfiles(user.getId()));
    }

    @PostMapping("/students/coding-profiles")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CodingProfileDto> linkProfile(
            Authentication authentication,
            @Valid @RequestBody LinkCodingProfileRequest request) {
        User user = getUser(authentication);
        return ResponseEntity.ok(codingProfileService.linkProfileForStudent(user.getId(), request));
    }

    @PostMapping("/students/coding-profiles/{platform}/sync")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CodingProfileSnapshotDto> syncMyProfile(
            Authentication authentication,
            @PathVariable String platform) {
        User user = getUser(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(codingProfileService.syncMyProfile(user.getId(), platform));
    }

    @PostMapping("/students/coding-profiles/{platform}/snapshots")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CodingProfileSnapshotDto> recordMySnapshot(
            Authentication authentication,
            @PathVariable String platform,
            @Valid @RequestBody RecordCodingSnapshotRequest request) {
        User user = getUser(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(codingProfileService.recordStudentSnapshot(user.getId(), platform, request));
    }

    @GetMapping("/students/coding-profiles/{platform}/snapshots")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<CodingProfileSnapshotDto>> getMySnapshots(
            Authentication authentication,
            @PathVariable String platform) {
        User user = getUser(authentication);
        return ResponseEntity.ok(codingProfileService.getMySnapshots(user.getId(), platform));
    }

    // ===== STAFF ENDPOINTS =====

    @GetMapping("/staff/coding-profiles/overview")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<CodingProfileDto>> getStaffOverview(Authentication authentication) {
        User user = getUser(authentication);
        return ResponseEntity.ok(codingProfileService.getStaffOverview(user.getId(), isSuperAdmin(user)));
    }

    @GetMapping("/staff/coding-profiles/students/{studentId}")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<CodingProfileDto>> getStudentProfiles(
            Authentication authentication,
            @PathVariable Long studentId) {
        User user = getUser(authentication);
        return ResponseEntity.ok(codingProfileService.getProfilesForStaff(user.getId(), isSuperAdmin(user), studentId));
    }

    @PutMapping("/staff/coding-profiles/students/{studentId}/{platform}/verify")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CodingProfileDto> verifyProfile(
            Authentication authentication,
            @PathVariable Long studentId,
            @PathVariable String platform,
            @Valid @RequestBody VerifyCodingProfileRequest request) {
        User user = getUser(authentication);
        return ResponseEntity.ok(codingProfileService.verifyProfile(
                user.getId(), isSuperAdmin(user), studentId, platform, request));
    }

    @PostMapping("/staff/coding-profiles/students/{studentId}/{platform}/snapshots")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CodingProfileSnapshotDto> recordStaffSnapshot(
            Authentication authentication,
            @PathVariable Long studentId,
            @PathVariable String platform,
            @Valid @RequestBody RecordCodingSnapshotRequest request) {
        User user = getUser(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(codingProfileService.recordStaffSnapshot(
                        user.getId(), isSuperAdmin(user), studentId, platform, request));
    }

    @PostMapping("/staff/coding-profiles/students/{studentId}/{platform}/sync")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CodingProfileSnapshotDto> syncStudentProfile(
            Authentication authentication,
            @PathVariable Long studentId,
            @PathVariable String platform) {
        User user = getUser(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(codingProfileService.syncStudentProfileForStaff(
                        user.getId(), isSuperAdmin(user), studentId, platform));
    }

    @GetMapping("/staff/coding-profiles/students/{studentId}/{platform}/snapshots")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<CodingProfileSnapshotDto>> getStudentSnapshots(
            Authentication authentication,
            @PathVariable Long studentId,
            @PathVariable String platform) {
        User user = getUser(authentication);
        return ResponseEntity.ok(codingProfileService.getSnapshotsForStaff(
                user.getId(), isSuperAdmin(user), studentId, platform));
    }

    private User getUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
