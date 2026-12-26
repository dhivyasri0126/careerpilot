package com.careerpilot.assessment.controller;

import com.careerpilot.assessment.dto.AssessmentDtos.*;
import com.careerpilot.assessment.service.AssessmentService;
import com.careerpilot.assessment.service.CodeExecutionService;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class AssessmentController {

    private final AssessmentService assessmentService;
    private final CodeExecutionService codeExecutionService;
    private final UserRepository userRepository;

    // ===== STAFF ENDPOINTS =====

    @PostMapping("/staff/assessments")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<AssessmentSummaryDto> createAssessment(
            Authentication auth,
            @Valid @RequestBody CreateAssessmentRequest request) {
        User user = getUser(auth);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(assessmentService.createAssessment(user.getId(), request));
    }

    @GetMapping("/staff/assessments")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<AssessmentSummaryDto>> listAssessments(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.listStaffAssessments(user.getId(), isSuperAdmin(user)));
    }

    @PostMapping("/staff/assessments/{id}/questions")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<StaffQuestionDto> addQuestion(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody CreateQuestionRequest request) {
        User user = getUser(auth);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(assessmentService.addQuestion(user.getId(), isSuperAdmin(user), id, request));
    }

    @GetMapping("/staff/assessments/{id}/questions")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<StaffQuestionDto>> getQuestions(
            Authentication auth,
            @PathVariable Long id) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.getStaffQuestions(user.getId(), isSuperAdmin(user), id));
    }

    @PostMapping("/staff/assessments/{id}/assign")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Object>> assignStudents(
            Authentication auth,
            @PathVariable Long id,
            @RequestBody AssignAssessmentRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.assignStudents(user.getId(), isSuperAdmin(user), id, request));
    }

    @PutMapping("/staff/assessments/{id}/status")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<AssessmentSummaryDto> updateStatus(
            Authentication auth,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.updateStatus(
                user.getId(), isSuperAdmin(user), id, body.get("status")));
    }

    @PutMapping("/staff/assessments/{id}/schedule")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<AssessmentSummaryDto> rescheduleAssessment(
            Authentication auth,
            @PathVariable Long id,
            @RequestBody UpdateAssessmentScheduleRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.rescheduleAssessment(
                user.getId(), isSuperAdmin(user), id, request));
    }

    @GetMapping("/staff/assessments/{id}/attempts")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<AttemptDetailDto>> getAttempts(
            Authentication auth,
            @PathVariable Long id) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.getAttemptsForStaff(user.getId(), isSuperAdmin(user), id));
    }

    @PutMapping("/staff/assessments/attempts/{attemptId}/evaluate")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<AttemptDetailDto> evaluateAttempt(
            Authentication auth,
            @PathVariable Long attemptId,
            @Valid @RequestBody EvaluateAttemptRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.evaluateAttempt(
                user.getId(), isSuperAdmin(user), attemptId, request));
    }

    @PostMapping("/staff/assessments/{id}/publish-results")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Object>> publishResults(
            Authentication auth,
            @PathVariable Long id) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.publishResults(user.getId(), isSuperAdmin(user), id));
    }

    // ===== STUDENT ENDPOINTS =====

    @GetMapping("/students/assessments")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<StudentAssessmentListItemDto>> listMyAssessments(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.listStudentAssessments(user.getId()));
    }

    @PostMapping("/students/assessments/{id}/start")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<StudentAttemptSessionDto> startAttempt(
            Authentication auth,
            @PathVariable Long id,
            @RequestBody StartAttemptRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.startAttempt(user.getId(), id, request));
    }

    @PutMapping("/students/assessments/{id}/answers")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<AnswerDto> saveAnswer(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody SaveAnswerRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.saveAnswer(user.getId(), id, request));
    }

    @PostMapping("/students/assessments/{id}/proctoring-events")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Object>> logProctoringEvent(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody ProctoringEventRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.recordProctoringEvent(user.getId(), id, request));
    }

    @PostMapping("/students/assessments/{id}/submit")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<AttemptDetailDto> submitAttempt(
            Authentication auth,
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean auto) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.submitAttempt(user.getId(), id, auto));
    }

    @GetMapping("/students/assessments/{id}/result")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<AttemptDetailDto> getMyResult(
            Authentication auth,
            @PathVariable Long id) {
        User user = getUser(auth);
        return ResponseEntity.ok(assessmentService.getMyAttemptResult(user.getId(), id));
    }

    // ===== SANDBOXED CODING COMPILER (RUN / SUBMIT / HISTORY) =====

    @PostMapping("/students/assessments/{id}/code/run")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CodeExecutionResponseDto> runCode(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody RunCodeRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(codeExecutionService.executeForStudent(user.getId(), id, request));
    }

    @GetMapping("/students/assessments/{id}/questions/{questionId}/submissions")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<CodeSubmissionHistoryDto>> getMyCodeSubmissions(
            Authentication auth,
            @PathVariable Long id,
            @PathVariable Long questionId) {
        User user = getUser(auth);
        return ResponseEntity.ok(codeExecutionService.getMySubmissions(user.getId(), id, questionId));
    }

    @GetMapping("/staff/assessments/{id}/students/{studentId}/code-submissions")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<CodeSubmissionHistoryDto>> getStudentCodeSubmissions(
            Authentication auth,
            @PathVariable Long id,
            @PathVariable Long studentId) {
        User user = getUser(auth);
        return ResponseEntity.ok(codeExecutionService.getStudentSubmissionsForStaff(user.getId(), isSuperAdmin(user), id, studentId));
    }

    // ===== LIVE MOCK INTERVIEW WEBRTC SIGNALING & CHAT =====

    @PostMapping("/interview-rooms/{attemptId}/signals")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<RoomSignalDto> postSignal(
            Authentication auth,
            @PathVariable Long attemptId,
            @Valid @RequestBody RoomSignalRequest request) {
        User user = getUser(auth);
        boolean isStaffOrAdmin = isStaffOrAdmin(user);
        return ResponseEntity.ok(assessmentService.postSignal(user.getId(), isStaffOrAdmin, isSuperAdmin(user), attemptId, request));
    }

    @GetMapping("/interview-rooms/{attemptId}/signals")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<RoomSignalDto>> getSignals(
            Authentication auth,
            @PathVariable Long attemptId,
            @RequestParam(defaultValue = "0") Long afterId) {
        User user = getUser(auth);
        boolean isStaffOrAdmin = isStaffOrAdmin(user);
        return ResponseEntity.ok(assessmentService.getSignals(user.getId(), isStaffOrAdmin, isSuperAdmin(user), attemptId, afterId));
    }

    private boolean isStaffOrAdmin(User user) {
        String role = user.getRole().getName();
        return "STAFF".equalsIgnoreCase(role) || "SUPER_ADMIN".equalsIgnoreCase(role);
    }

    private User getUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
