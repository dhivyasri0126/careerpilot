package com.careerpilot.leetcode.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.AssignmentSubmissionDto;
import com.careerpilot.leetcode.dto.CreateSubmissionRequest;
import com.careerpilot.leetcode.dto.StudentAssignmentDto;
import com.careerpilot.leetcode.service.StudentLeetCodeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/students/assignments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
public class StudentAssignmentController {

    private final StudentLeetCodeService studentLeetCodeService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<StudentAssignmentDto>> getMyAssignments(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(studentLeetCodeService.getMyAssignments(user.getId()));
    }

    @PostMapping("/{studentAssignmentId}/submit")
    public ResponseEntity<AssignmentSubmissionDto> submitAssignment(
            Authentication authentication,
            @PathVariable Long studentAssignmentId,
            @Valid @RequestBody CreateSubmissionRequest request) {

        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(studentLeetCodeService.submitAssignment(user.getId(), studentAssignmentId, request));
    }

    @GetMapping("/submissions")
    public ResponseEntity<List<AssignmentSubmissionDto>> getMySubmissions(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(studentLeetCodeService.getMySubmissions(user.getId()));
    }

    private User getUserFromAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
}
