package com.careerpilot.leetcode.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.*;
import com.careerpilot.leetcode.service.CodingAssignmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/staff/assignments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
public class CodingAssignmentController {

    private final CodingAssignmentService assignmentService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<CodingAssignmentDto> createAssignment(
            Authentication authentication,
            @Valid @RequestBody CreateCodingAssignmentRequest request) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        CodingAssignmentDto created = assignmentService.createAssignment(user.getId(), isSuperAdmin, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<CodingAssignmentDto>> getAssignments(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(assignmentService.getAssignments(user.getId(), isSuperAdmin));
    }

<<<<<<< HEAD
=======
    @PutMapping("/{id}")
    public ResponseEntity<CodingAssignmentDto> updateAssignment(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody UpdateCodingAssignmentRequest request) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(assignmentService.updateAssignment(user.getId(), isSuperAdmin, id, request));
    }

>>>>>>> divya/main
    @GetMapping("/{id}")
    public ResponseEntity<CodingAssignmentDto> getAssignmentById(
            Authentication authentication,
            @PathVariable Long id) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(assignmentService.getAssignmentById(user.getId(), isSuperAdmin, id));
    }

    @GetMapping("/{id}/students")
    public ResponseEntity<List<StudentAssignmentDto>> getAssignmentStudents(
            Authentication authentication,
            @PathVariable Long id) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(assignmentService.getAssignmentStudents(user.getId(), isSuperAdmin, id));
    }

    @GetMapping("/submissions")
    public ResponseEntity<Page<AssignmentSubmissionDto>> getSubmissions(
            Authentication authentication,
            @RequestParam(required = false) String reviewStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        return ResponseEntity.ok(assignmentService.getSubmissionsForStaff(user.getId(), isSuperAdmin, reviewStatus, pageable));
    }

    @PutMapping("/submissions/{submissionId}/review")
    public ResponseEntity<AssignmentSubmissionDto> reviewSubmission(
            Authentication authentication,
            @PathVariable Long submissionId,
            @Valid @RequestBody ReviewSubmissionRequest request) {

        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);

        return ResponseEntity.ok(assignmentService.reviewSubmission(user.getId(), isSuperAdmin, submissionId, request));
    }

    private User getUserFromAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
