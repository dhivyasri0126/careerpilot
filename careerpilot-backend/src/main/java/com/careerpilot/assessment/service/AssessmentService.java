package com.careerpilot.assessment.service;

import com.careerpilot.assessment.dto.AssessmentDtos.*;
import com.careerpilot.assessment.entity.*;
import com.careerpilot.assessment.repository.*;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.codeexecution.service.SelfHostedCodeExecutorClient;
import com.careerpilot.notification.service.NotificationService;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class AssessmentService {

    private static final List<String> ASSESSMENT_TYPES = List.of("ASSESSMENT", "MOCK_INTERVIEW");
    private static final List<String> ROUND_TYPES = List.of("TECHNICAL", "APTITUDE", "CODING", "HR");
    private static final List<String> QUESTION_TYPES = List.of("MCQ", "CODING", "SHORT_ANSWER", "BEHAVIORAL");
    private static final Set<String> SUSPICIOUS_EVENTS = Set.of("TAB_SWITCH", "WINDOW_BLUR", "COPY_ATTEMPT", "PASTE_ATTEMPT", "FULLSCREEN_EXIT");

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter
            .ofPattern("yyyy-MM-dd HH:mm 'UTC'")
            .withZone(ZoneOffset.UTC);

    private final AssessmentRepository assessmentRepository;
    private final AssessmentQuestionRepository questionRepository;
    private final AssessmentAssignmentRepository assignmentRepository;
    private final AssessmentAttemptRepository attemptRepository;
    private final AssessmentAnswerRepository answerRepository;
    private final ProctoringEventRepository proctoringEventRepository;
    private final CodingQuestionTestCaseRepository testCaseRepository;
    private final InterviewRoomSignalRepository signalRepository;
    private final SelfHostedCodeExecutorClient codeExecutorClient;
    private final CodeExecutionService codeExecutionService;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final StaffService staffService;
    private final NotificationService notificationService;

    // ===== STAFF OPERATIONS =====

    @Transactional
    public AssessmentSummaryDto createAssessment(Long staffUserId, CreateAssessmentRequest req) {
        User staff = getUser(staffUserId);
        String assessmentType = validateEnum(req.assessmentType(), ASSESSMENT_TYPES, "assessmentType");
        String roundType = validateEnum(req.roundType(), ROUND_TYPES, "roundType");

        Assessment assessment = Assessment.builder()
                .title(req.title().trim())
                .description(req.description())
                .assessmentType(assessmentType)
                .roundType(roundType)
                .instructions(req.instructions())
                .evaluationCriteria(req.evaluationCriteria())
                .durationMinutes(req.durationMinutes())
                .passingScore(req.passingScore())
                .totalMarks(BigDecimal.ZERO)
                .scheduledStart(req.scheduledStart())
                .scheduledEnd(req.scheduledEnd())
                .proctoringEnabled(req.proctoringEnabled() == null || req.proctoringEnabled())
                .screenShareRequired(Boolean.TRUE.equals(req.screenShareRequired()))
                .tabSwitchLimit(req.tabSwitchLimit() != null && req.tabSwitchLimit() > 0 ? req.tabSwitchLimit() : 3)
                .status(req.scheduledStart() != null ? "SCHEDULED" : "DRAFT")
                .createdBy(staff)
                .build();

        return toSummaryDto(assessmentRepository.save(assessment));
    }

    @Transactional(readOnly = true)
    public List<AssessmentSummaryDto> listStaffAssessments(Long staffUserId, boolean isSuperAdmin) {
        List<Assessment> list = isSuperAdmin
                ? assessmentRepository.findAllByOrderByCreatedAtDesc()
                : assessmentRepository.findByCreatedByIdOrderByCreatedAtDesc(staffUserId);
        return list.stream().map(this::toSummaryDto).toList();
    }

    @Transactional
    public StaffQuestionDto addQuestion(Long staffUserId, boolean isSuperAdmin, Long assessmentId, CreateQuestionRequest req) {
        Assessment assessment = getManagedAssessment(staffUserId, isSuperAdmin, assessmentId);
        String qType = validateEnum(req.questionType(), QUESTION_TYPES, "questionType");
        int seq = req.sequenceNo() != null
                ? req.sequenceNo()
                : questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(assessmentId).size() + 1;

        AssessmentQuestion question = AssessmentQuestion.builder()
                .assessment(assessment)
                .sequenceNo(seq)
                .questionType(qType)
                .title(req.title() != null && !req.title().isBlank() ? req.title().trim() : null)
                .questionText(req.questionText().trim())
                .inputFormat(req.inputFormat())
                .outputFormat(req.outputFormat())
                .constraintsText(req.constraintsText())
                .timeLimitMs(req.timeLimitMs() != null && req.timeLimitMs() >= 500 ? req.timeLimitMs() : 2000)
                .memoryLimitMb(req.memoryLimitMb() != null && req.memoryLimitMb() >= 32 ? req.memoryLimitMb() : 256)
                .topic(req.topic())
                .marks(req.marks())
                .optionsJson(req.optionsJson())
                .correctAnswer(req.correctAnswer())
                .testCasesJson(req.testCasesJson())
                .evaluationRubric(req.evaluationRubric())
                .build();

        AssessmentQuestion saved = questionRepository.save(question);

        if (req.testCases() != null && !req.testCases().isEmpty()) {
            int tcSeq = 1;
            for (TestCaseInput tc : req.testCases()) {
                testCaseRepository.save(CodingQuestionTestCase.builder()
                        .question(saved)
                        .sequenceNo(tcSeq++)
                        .inputData(tc.inputData())
                        .expectedOutput(tc.expectedOutput())
                        .sample(tc.sample())
                        .explanation(tc.explanation())
                        .build());
            }
        }

        recalculateTotalMarks(assessment);
        return toStaffQuestionDto(saved);
    }

    @Transactional(readOnly = true)
    public List<StaffQuestionDto> getStaffQuestions(Long staffUserId, boolean isSuperAdmin, Long assessmentId) {
        getManagedAssessment(staffUserId, isSuperAdmin, assessmentId);
        return questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(assessmentId).stream()
                .map(this::toStaffQuestionDto)
                .toList();
    }

    @Transactional
    public Map<String, Object> assignStudents(
            Long staffUserId,
            boolean isSuperAdmin,
            Long assessmentId,
            AssignAssessmentRequest req) {
        Assessment assessment = getManagedAssessment(staffUserId, isSuperAdmin, assessmentId);

        List<Long> targetIds;
        if (req.studentIds() != null && !req.studentIds().isEmpty()) {
            for (Long sId : req.studentIds()) {
                staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, sId);
            }
            targetIds = req.studentIds();
        } else {
            targetIds = staffService.getPermittedStudentIds(staffUserId, isSuperAdmin);
            if (req.targetBatch() != null && !req.targetBatch().isBlank()) {
                List<Student> students = studentRepository.findByIdIn(targetIds);
                targetIds = students.stream()
                        .filter(s -> req.targetBatch().trim().equalsIgnoreCase(String.valueOf(s.getGraduationYear())))
                        .map(Student::getId)
                        .toList();
            }
        }

        List<Student> students = studentRepository.findByIdIn(targetIds);
        int newlyAssigned = 0;

        for (Student student : students) {
            if (!assignmentRepository.existsByAssessmentIdAndStudentId(assessmentId, student.getId())) {
                assignmentRepository.save(AssessmentAssignment.builder()
                        .assessment(assessment)
                        .student(student)
                        .build());
                newlyAssigned++;

                User studentUser = student.getUser();
                String tz = notificationService.getMailTimezone();
                java.time.ZoneId zone = java.time.ZoneId.of(tz);
                String dateStr = assessment.getScheduledStart() != null
                        ? DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(zone).format(assessment.getScheduledStart())
                        : "To be announced";
                String timeStr = assessment.getScheduledStart() != null
                        ? DateTimeFormatter.ofPattern("HH:mm").withZone(zone).format(assessment.getScheduledStart())
                        : "Flexible";
                String joinUrl = notificationService.getFrontendBaseUrl() + "/assessments/" + assessment.getId() + "/take";
                notificationService.sendTemplateEmailAsync(
                        studentUser,
                        "ASSESSMENT_SCHEDULED",
                        Map.ofEntries(
                                Map.entry("studentName", studentUser.getName()),
                                Map.entry("title", assessment.getTitle()),
                                Map.entry("assessmentType", assessment.getAssessmentType().replace('_', ' ')),
                                Map.entry("roundType", assessment.getRoundType()),
                                Map.entry("interviewDate", dateStr),
                                Map.entry("startTime", timeStr),
                                Map.entry("timezone", tz),
                                Map.entry("durationMinutes", String.valueOf(assessment.getDurationMinutes())),
                                Map.entry("scheduledStart", formatInstant(assessment.getScheduledStart())),
                                Map.entry("scheduledEnd", formatInstant(assessment.getScheduledEnd())),
                                Map.entry("instructions", assessment.getInstructions() != null && !assessment.getInstructions().isBlank()
                                        ? assessment.getInstructions()
                                        : "Log in before the scheduled window and review consent disclosures."),
                                Map.entry("joinUrl", joinUrl),
                                Map.entry("proctoringEnabled", assessment.isProctoringEnabled() ? "Yes (Consent Required)" : "No")
                        ),
                        "ASSESSMENT",
                        assessment.getId(),
                        "ASSESSMENT_SCHEDULED:" + assessment.getId() + ":" + studentUser.getId()
                );
            }
        }

        if ("DRAFT".equalsIgnoreCase(assessment.getStatus()) && newlyAssigned > 0) {
            assessment.setStatus("SCHEDULED");
            assessmentRepository.save(assessment);
        }

        return Map.of(
                "assessmentId", assessmentId,
                "assignedCount", newlyAssigned
        );
    }

    @Transactional
    public AssessmentSummaryDto updateStatus(Long staffUserId, boolean isSuperAdmin, Long assessmentId, String newStatus) {
        Assessment assessment = getManagedAssessment(staffUserId, isSuperAdmin, assessmentId);
        String status = validateEnum(newStatus, List.of("DRAFT", "SCHEDULED", "LIVE", "COMPLETED", "ARCHIVED"), "status");
        assessment.setStatus(status);
        return toSummaryDto(assessmentRepository.save(assessment));
    }

    @Transactional
    public AssessmentSummaryDto rescheduleAssessment(
            Long staffUserId,
            boolean isSuperAdmin,
            Long assessmentId,
            UpdateAssessmentScheduleRequest req) {
        Assessment assessment = getManagedAssessment(staffUserId, isSuperAdmin, assessmentId);
        Instant oldStart = assessment.getScheduledStart();
        Instant oldEnd = assessment.getScheduledEnd();

        assessment.setScheduledStart(req.scheduledStart());
        assessment.setScheduledEnd(req.scheduledEnd());
        if (req.durationMinutes() != null && req.durationMinutes() > 0) {
            assessment.setDurationMinutes(req.durationMinutes());
        }
        if (req.instructions() != null) {
            assessment.setInstructions(req.instructions());
        }
        if (req.scheduledStart() != null && "DRAFT".equalsIgnoreCase(assessment.getStatus())) {
            assessment.setStatus("SCHEDULED");
        }
        Assessment saved = assessmentRepository.save(assessment);

        boolean changed = !Objects.equals(oldStart, req.scheduledStart()) || !Objects.equals(oldEnd, req.scheduledEnd());
        if (changed) {
            String tz = notificationService.getMailTimezone();
            java.time.ZoneId zone = java.time.ZoneId.of(tz);
            String dateStr = saved.getScheduledStart() != null
                    ? DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(zone).format(saved.getScheduledStart())
                    : "To be announced";
            String timeStr = saved.getScheduledStart() != null
                    ? DateTimeFormatter.ofPattern("HH:mm").withZone(zone).format(saved.getScheduledStart())
                    : "Flexible";
            String joinUrl = notificationService.getFrontendBaseUrl() + "/assessments/" + saved.getId() + "/take";
            long version = saved.getScheduledStart() != null ? saved.getScheduledStart().toEpochMilli() : Instant.now().toEpochMilli();

            for (AssessmentAssignment aa : assignmentRepository.findByAssessmentId(saved.getId())) {
                User studentUser = aa.getStudent().getUser();
                notificationService.sendTemplateEmailAsync(
                        studentUser,
                        "MOCK_INTERVIEW_RESCHEDULED",
                        Map.ofEntries(
                                Map.entry("studentName", studentUser.getName()),
                                Map.entry("title", saved.getTitle()),
                                Map.entry("assessmentType", saved.getAssessmentType().replace('_', ' ')),
                                Map.entry("roundType", saved.getRoundType()),
                                Map.entry("oldScheduledStart", formatInstant(oldStart)),
                                Map.entry("oldScheduledEnd", formatInstant(oldEnd)),
                                Map.entry("interviewDate", dateStr),
                                Map.entry("startTime", timeStr),
                                Map.entry("timezone", tz),
                                Map.entry("durationMinutes", String.valueOf(saved.getDurationMinutes())),
                                Map.entry("instructions", saved.getInstructions() != null && !saved.getInstructions().isBlank()
                                        ? saved.getInstructions()
                                        : "Log in before the updated window."),
                                Map.entry("joinUrl", joinUrl)
                        ),
                        "ASSESSMENT",
                        saved.getId(),
                        "MOCK_INTERVIEW_RESCHEDULED:" + saved.getId() + ":" + studentUser.getId() + ":" + version
                );
            }
        }
        return toSummaryDto(saved);
    }

    @Transactional(readOnly = true)
    public List<AttemptDetailDto> getAttemptsForStaff(Long staffUserId, boolean isSuperAdmin, Long assessmentId) {
        getManagedAssessment(staffUserId, isSuperAdmin, assessmentId);
        List<Long> permittedIds = staffService.getPermittedStudentIds(staffUserId, isSuperAdmin);
        return attemptRepository.findByAssessmentIdOrderByUpdatedAtDesc(assessmentId).stream()
                .filter(a -> isSuperAdmin || permittedIds.contains(a.getStudent().getId()))
                .map(a -> toAttemptDetailDto(a, true))
                .toList();
    }

    @Transactional
    public AttemptDetailDto evaluateAttempt(
            Long staffUserId,
            boolean isSuperAdmin,
            Long attemptId,
            EvaluateAttemptRequest req) {
        AssessmentAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, attempt.getStudent().getId());
        User staff = getUser(staffUserId);

        BigDecimal staffTotal = BigDecimal.ZERO;
        BigDecimal autoTotal = BigDecimal.ZERO;

        if (req.answers() != null) {
            for (EvaluateAnswerItem item : req.answers()) {
                AssessmentAnswer ans = answerRepository.findById(item.answerId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Answer not found: " + item.answerId()));
                if (!ans.getAttempt().getId().equals(attemptId)) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Answer does not belong to this attempt");
                }
                BigDecimal clamped = item.score().max(BigDecimal.ZERO).min(ans.getMaxMarks());
                ans.setScore(clamped);
                ans.setStaffFeedback(item.staffFeedback());
                ans.setAutoGraded(false);
                answerRepository.save(ans);
            }
        }

        List<AssessmentAnswer> allAnswers = answerRepository.findByAttemptId(attemptId);
        for (AssessmentAnswer ans : allAnswers) {
            BigDecimal score = ans.getScore() != null ? ans.getScore() : BigDecimal.ZERO;
            if (ans.isAutoGraded()) {
                autoTotal = autoTotal.add(score);
            } else {
                staffTotal = staffTotal.add(score);
            }
        }

        attempt.setAutoScore(autoTotal);
        attempt.setStaffScore(staffTotal);
        attempt.setTotalScore(autoTotal.add(staffTotal));
        attempt.setOverallFeedback(req.overallFeedback());
        if (req.privateStaffNotes() != null) attempt.setPrivateStaffNotes(req.privateStaffNotes());
        if (req.scoreApproach() != null) attempt.setScoreApproach(req.scoreApproach());
        if (req.scoreCorrectness() != null) attempt.setScoreCorrectness(req.scoreCorrectness());
        if (req.scoreEfficiency() != null) attempt.setScoreEfficiency(req.scoreEfficiency());
        if (req.scoreCommunication() != null) attempt.setScoreCommunication(req.scoreCommunication());
        if (req.timeComplexity() != null) attempt.setTimeComplexity(req.timeComplexity());
        if (req.spaceComplexity() != null) attempt.setSpaceComplexity(req.spaceComplexity());
        attempt.setEvaluatedBy(staff);
        attempt.setEvaluatedAt(Instant.now());
        attempt.setStatus("EVALUATED");

        return toAttemptDetailDto(attemptRepository.save(attempt), true);
    }

    @Transactional
    public RoomSignalDto postSignal(Long userId, boolean isStaffOrAdmin, boolean isSuperAdmin, Long attemptId, RoomSignalRequest req) {
        AssessmentAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));
        User user = getUser(userId);
        if (isStaffOrAdmin) {
            staffService.validateStaffAccessToStudent(userId, isSuperAdmin, attempt.getStudent().getId());
        } else if (!attempt.getStudent().getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Not authorized to access this interview room.");
        }
        String sigType = validateEnum(req.signalType(), List.of("OFFER", "ANSWER", "ICE", "CHAT", "STATUS"), "signalType");
        InterviewRoomSignal saved = signalRepository.save(InterviewRoomSignal.builder()
                .assessment(attempt.getAssessment())
                .attempt(attempt)
                .senderUser(user)
                .senderRole(user.getRole().getName())
                .signalType(sigType)
                .payload(req.payload())
                .build());
        return new RoomSignalDto(saved.getId(), attemptId, user.getId(), user.getName(), saved.getSenderRole(),
                saved.getSignalType(), saved.getPayload(), saved.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<RoomSignalDto> getSignals(Long userId, boolean isStaffOrAdmin, boolean isSuperAdmin, Long attemptId, Long afterId) {
        AssessmentAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));
        if (isStaffOrAdmin) {
            staffService.validateStaffAccessToStudent(userId, isSuperAdmin, attempt.getStudent().getId());
        } else if (!attempt.getStudent().getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Not authorized to access this interview room.");
        }
        long cursor = afterId != null ? afterId : 0L;
        return signalRepository.findTop100ByAttemptIdAndIdGreaterThanOrderByIdAsc(attemptId, cursor).stream()
                .map(s -> new RoomSignalDto(s.getId(), attemptId, s.getSenderUser().getId(), s.getSenderUser().getName(),
                        s.getSenderRole(), s.getSignalType(), s.getPayload(), s.getCreatedAt()))
                .toList();
    }

    @Transactional
    public Map<String, Object> publishResults(Long staffUserId, boolean isSuperAdmin, Long assessmentId) {
        Assessment assessment = getManagedAssessment(staffUserId, isSuperAdmin, assessmentId);
        assessment.setResultsPublished(true);
        assessment.setResultsPublishedAt(Instant.now());
        assessment.setStatus("COMPLETED");
        assessmentRepository.save(assessment);

        List<AssessmentAttempt> attempts = attemptRepository.findByAssessmentIdOrderByUpdatedAtDesc(assessmentId);
        int notified = 0;
        String templateCode = "MOCK_INTERVIEW".equalsIgnoreCase(assessment.getAssessmentType())
                ? "INTERVIEW_FEEDBACK_PUBLISHED"
                : "ASSESSMENT_RESULTS_PUBLISHED";
        String joinUrl = notificationService.getFrontendBaseUrl() + "/assessments";
        for (AssessmentAttempt attempt : attempts) {
            User studentUser = attempt.getStudent().getUser();
            notificationService.sendTemplateEmailAsync(
                    studentUser,
                    templateCode,
                    Map.of(
                            "studentName", studentUser.getName(),
                            "title", assessment.getTitle(),
                            "roundType", assessment.getRoundType(),
                            "totalScore", String.valueOf(attempt.getTotalScore() != null ? attempt.getTotalScore() : BigDecimal.ZERO),
                            "totalMarks", String.valueOf(assessment.getTotalMarks()),
                            "feedback", attempt.getOverallFeedback() != null ? attempt.getOverallFeedback() : "Log in to view your detailed feedback.",
                            "joinUrl", joinUrl
                    ),
                    "ASSESSMENT_ATTEMPT",
                    attempt.getId(),
                    templateCode + ":" + attempt.getId()
            );
            notified++;
        }

        return Map.of(
                "assessmentId", assessmentId,
                "resultsPublished", true,
                "studentsNotified", notified
        );
    }

    // ===== STUDENT OPERATIONS =====

    @Transactional(readOnly = true)
    public List<StudentAssessmentListItemDto> listStudentAssessments(Long userId) {
        Student student = getOrCreateStudent(userId);
        List<AssessmentAssignment> assignments = assignmentRepository.findByStudentIdOrderByAssignedAtDesc(student.getId());
        List<StudentAssessmentListItemDto> list = new ArrayList<>();

        for (AssessmentAssignment aa : assignments) {
            Assessment a = aa.getAssessment();
            Optional<AssessmentAttempt> attemptOpt = attemptRepository.findByAssessmentIdAndStudentId(a.getId(), student.getId());
            boolean published = a.isResultsPublished();

            list.add(new StudentAssessmentListItemDto(
                    a.getId(),
                    a.getTitle(),
                    a.getDescription(),
                    a.getAssessmentType(),
                    a.getRoundType(),
                    a.getInstructions(),
                    a.getDurationMinutes(),
                    a.getTotalMarks(),
                    a.getScheduledStart(),
                    a.getScheduledEnd(),
                    a.isProctoringEnabled(),
                    a.isScreenShareRequired(),
                    a.getTabSwitchLimit(),
                    a.getStatus(),
                    published,
                    attemptOpt.map(AssessmentAttempt::getId).orElse(null),
                    attemptOpt.map(AssessmentAttempt::getStatus).orElse("NOT_STARTED"),
                    attemptOpt.map(AssessmentAttempt::getExpiresAt).orElse(null),
                    published ? attemptOpt.map(AssessmentAttempt::getTotalScore).orElse(null) : null,
                    published ? attemptOpt.map(AssessmentAttempt::getOverallFeedback).orElse(null) : null,
                    attemptOpt.map(AssessmentAttempt::getTabSwitchCount).orElse(0)
            ));
        }

        return list;
    }

    @Transactional
    public StudentAttemptSessionDto startAttempt(Long userId, Long assessmentId, StartAttemptRequest req) {
        Student student = getOrCreateStudent(userId);
        Assessment assessment = assessmentRepository.findById(assessmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assessment not found"));

        if (!assignmentRepository.existsByAssessmentIdAndStudentId(assessmentId, student.getId())) {
            throw new AccessDeniedException("You are not assigned to this assessment");
        }

        Optional<AssessmentAttempt> existingOpt = attemptRepository.findByAssessmentIdAndStudentId(assessmentId, student.getId());
        if (existingOpt.isPresent()) {
            AssessmentAttempt existing = existingOpt.get();
            if ("IN_PROGRESS".equalsIgnoreCase(existing.getStatus())
                    && existing.getExpiresAt() != null
                    && existing.getExpiresAt().isBefore(Instant.now())) {
                finalizeAttempt(existing, "AUTO_SUBMITTED");
            }
            return toStudentSessionDto(existing);
        }

        if (assessment.isProctoringEnabled() && !req.proctoringConsentGiven()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Explicit proctoring consent is required before starting this assessment.");
        }
        if (assessment.isScreenShareRequired() && !req.screenShareConsented()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Screen sharing permission consent is required for this assessment.");
        }

        Instant now = Instant.now();
        Instant expiresAt = now.plus(Duration.ofMinutes(assessment.getDurationMinutes()));

        AssessmentAttempt attempt = AssessmentAttempt.builder()
                .assessment(assessment)
                .student(student)
                .status("IN_PROGRESS")
                .proctoringConsentGiven(req.proctoringConsentGiven())
                .proctoringConsentAt(req.proctoringConsentGiven() ? now : null)
                .screenShareConsented(req.screenShareConsented())
                .screenShareActive(req.screenShareConsented())
                .startedAt(now)
                .expiresAt(expiresAt)
                .build();

        AssessmentAttempt saved = attemptRepository.save(attempt);

        if (req.proctoringConsentGiven()) {
            proctoringEventRepository.save(ProctoringEvent.builder()
                    .attempt(saved)
                    .eventType("CONSENT_GRANTED")
                    .severity("INFO")
                    .details("Proctoring consent granted; screenShare=" + req.screenShareConsented())
                    .build());
        }

        return toStudentSessionDto(saved);
    }

    @Transactional
    public AnswerDto saveAnswer(Long userId, Long assessmentId, SaveAnswerRequest req) {
        Student student = getOrCreateStudent(userId);
        AssessmentAttempt attempt = attemptRepository.findByAssessmentIdAndStudentId(assessmentId, student.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not started"));

        if (!"IN_PROGRESS".equalsIgnoreCase(attempt.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This assessment attempt is already submitted.");
        }
        if (attempt.getExpiresAt() != null && attempt.getExpiresAt().isBefore(Instant.now())) {
            finalizeAttempt(attempt, "AUTO_SUBMITTED");
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Time expired. Assessment was automatically submitted.");
        }

        AssessmentQuestion question = questionRepository.findById(req.questionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));
        if (!question.getAssessment().getId().equals(assessmentId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question does not belong to this assessment");
        }

        AssessmentAnswer answer = answerRepository.findByAttemptIdAndQuestionId(attempt.getId(), question.getId())
                .orElseGet(() -> AssessmentAnswer.builder()
                        .attempt(attempt)
                        .question(question)
                        .maxMarks(question.getMarks())
                        .build());

        answer.setAnswerText(req.answerText());
        answer.setSelectedOption(req.selectedOption());
        answer.setCodeLanguage(req.codeLanguage());
        answer.setCodeSubmission(req.codeSubmission());
        answer.setMaxMarks(question.getMarks());

        return toAnswerDto(answerRepository.save(answer), false);
    }

    @Transactional
    public Map<String, Object> recordProctoringEvent(Long userId, Long assessmentId, ProctoringEventRequest req) {
        Student student = getOrCreateStudent(userId);
        AssessmentAttempt attempt = attemptRepository.findByAssessmentIdAndStudentId(assessmentId, student.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));

        if (!"IN_PROGRESS".equalsIgnoreCase(attempt.getStatus())) {
            return Map.of("status", attempt.getStatus(), "autoSubmitted", false);
        }

        String eventType = req.eventType().trim().toUpperCase(Locale.ROOT);
        String severity = req.severity() != null && !req.severity().isBlank()
                ? req.severity().trim().toUpperCase(Locale.ROOT)
                : (SUSPICIOUS_EVENTS.contains(eventType) ? "WARNING" : "INFO");
        if (!List.of("INFO", "WARNING", "ALERT").contains(severity)) {
            severity = "INFO";
        }

        if ("TAB_SWITCH".equals(eventType)) {
            attempt.setTabSwitchCount(attempt.getTabSwitchCount() + 1);
            attempt.setSuspiciousEventsCount(attempt.getSuspiciousEventsCount() + 1);
            if (attempt.getTabSwitchCount() >= attempt.getAssessment().getTabSwitchLimit()) {
                severity = "ALERT";
            }
        } else if (SUSPICIOUS_EVENTS.contains(eventType)) {
            attempt.setSuspiciousEventsCount(attempt.getSuspiciousEventsCount() + 1);
        } else if ("SCREEN_SHARE_STARTED".equals(eventType)) {
            attempt.setScreenShareActive(true);
        } else if ("SCREEN_SHARE_STOPPED".equals(eventType)) {
            attempt.setScreenShareActive(false);
            severity = "WARNING";
        }

        proctoringEventRepository.save(ProctoringEvent.builder()
                .attempt(attempt)
                .eventType(eventType)
                .severity(severity)
                .details(req.details())
                .build());

        boolean autoSubmitted = false;
        if (attempt.getAssessment().isProctoringEnabled()
                && "TAB_SWITCH".equals(eventType)
                && attempt.getTabSwitchCount() >= attempt.getAssessment().getTabSwitchLimit()) {
            finalizeAttempt(attempt, "AUTO_SUBMITTED");
            proctoringEventRepository.save(ProctoringEvent.builder()
                    .attempt(attempt)
                    .eventType("AUTO_SUBMIT")
                    .severity("ALERT")
                    .details("Auto-submitted after reaching tab switch limit (" + attempt.getAssessment().getTabSwitchLimit() + ")")
                    .build());
            autoSubmitted = true;
        } else {
            attemptRepository.save(attempt);
        }

        return Map.of(
                "status", attempt.getStatus(),
                "tabSwitchCount", attempt.getTabSwitchCount(),
                "suspiciousEventsCount", attempt.getSuspiciousEventsCount(),
                "autoSubmitted", autoSubmitted
        );
    }

    @Transactional
    public AttemptDetailDto submitAttempt(Long userId, Long assessmentId, boolean autoSubmit) {
        Student student = getOrCreateStudent(userId);
        AssessmentAttempt attempt = attemptRepository.findByAssessmentIdAndStudentId(assessmentId, student.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));
        if ("IN_PROGRESS".equalsIgnoreCase(attempt.getStatus())) {
            finalizeAttempt(attempt, autoSubmit ? "AUTO_SUBMITTED" : "SUBMITTED");
        }
        return toAttemptDetailDto(attempt, attempt.getAssessment().isResultsPublished());
    }

    @Transactional(readOnly = true)
    public AttemptDetailDto getMyAttemptResult(Long userId, Long assessmentId) {
        Student student = getOrCreateStudent(userId);
        AssessmentAttempt attempt = attemptRepository.findByAssessmentIdAndStudentId(assessmentId, student.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));
        boolean published = attempt.getAssessment().isResultsPublished();
        return toAttemptDetailDto(attempt, published);
    }

    // ===== HELPERS =====

    private void finalizeAttempt(AssessmentAttempt attempt, String finalStatus) {
        Map<Long, AssessmentAnswer> answersByQuestion = new HashMap<>();
        answerRepository.findByAttemptId(attempt.getId())
                .forEach(answer -> answersByQuestion.put(answer.getQuestion().getId(), answer));

        List<AssessmentQuestion> questions =
                questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(attempt.getAssessment().getId());
        for (AssessmentQuestion question : questions) {
            AssessmentAnswer answer = answersByQuestion.computeIfAbsent(question.getId(), ignored ->
                    AssessmentAnswer.builder()
                            .attempt(attempt)
                            .question(question)
                            .maxMarks(question.getMarks())
                            .build());

            if ("MCQ".equalsIgnoreCase(question.getQuestionType())
                    && question.getCorrectAnswer() != null
                    && !question.getCorrectAnswer().isBlank()) {
                boolean correct = answer.getSelectedOption() != null
                        && question.getCorrectAnswer().trim().equalsIgnoreCase(answer.getSelectedOption().trim());
                answer.setScore(correct ? question.getMarks() : BigDecimal.ZERO);
                answer.setAutoGraded(true);
            } else if ("CODING".equalsIgnoreCase(question.getQuestionType())) {
                if (answer.getCodeSubmission() == null || answer.getCodeSubmission().isBlank()) {
                    answer.setScore(BigDecimal.ZERO);
                    answer.setAutoGraded(true);
                } else if (answer.getCodeLanguage() == null || answer.getCodeLanguage().isBlank()) {
                    answer.setScore(null);
                    answer.setAutoGraded(false);
                    log.warn("Skipping automatic code grading for assessment {} question {}: language is missing",
                            attempt.getAssessment().getId(), question.getId());
                } else if (testCaseRepository.findByQuestionIdOrderBySequenceNoAscIdAsc(question.getId()).isEmpty()) {
                    answer.setScore(null);
                    answer.setAutoGraded(false);
                    log.warn("Skipping automatic code grading for assessment {} question {}: no test cases configured",
                            attempt.getAssessment().getId(), question.getId());
                } else {
                    CodeExecutionResponseDto result = codeExecutionService.executeForStudent(
                            attempt.getStudent().getUser().getId(),
                            attempt.getAssessment().getId(),
                            new RunCodeRequest(question.getId(), answer.getCodeLanguage(), answer.getCodeSubmission(), "SUBMIT"));
                    if ("EXECUTOR_UNAVAILABLE".equals(result.status())) {
                        answer.setScore(null);
                        answer.setAutoGraded(false);
                        log.warn("Automatic code grading unavailable for assessment {} question {}: {}",
                                attempt.getAssessment().getId(), question.getId(), result.message());
                    } else {
                        answer.setScore(result.score() != null ? result.score() : BigDecimal.ZERO);
                        answer.setAutoGraded(true);
                    }
                }
            }
            answer.setMaxMarks(question.getMarks());
            answerRepository.save(answer);
        }

        BigDecimal autoScore = answersByQuestion.values().stream()
                .filter(AssessmentAnswer::isAutoGraded)
                .map(answer -> answer.getScore() != null ? answer.getScore() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        boolean fullyAutoGraded = !questions.isEmpty()
                && questions.stream().allMatch(question -> answersByQuestion.get(question.getId()).isAutoGraded());

        attempt.setAutoScore(autoScore);
        attempt.setTotalScore(autoScore.add(attempt.getStaffScore() != null ? attempt.getStaffScore() : BigDecimal.ZERO));
        attempt.setStatus(fullyAutoGraded ? "EVALUATED" : finalStatus);
        attempt.setSubmittedAt(Instant.now());
        attempt.setScreenShareActive(false);
        attemptRepository.save(attempt);
    }

    private void recalculateTotalMarks(Assessment assessment) {
        BigDecimal total = questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(assessment.getId()).stream()
                .map(AssessmentQuestion::getMarks)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        assessment.setTotalMarks(total);
        assessmentRepository.save(assessment);
    }

    private Assessment getManagedAssessment(Long staffUserId, boolean isSuperAdmin, Long assessmentId) {
        Assessment assessment = assessmentRepository.findById(assessmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assessment not found"));
        if (!isSuperAdmin && !assessment.getCreatedBy().getId().equals(staffUserId)) {
            throw new AccessDeniedException("You can only manage assessments you created");
        }
        return assessment;
    }

    private String validateEnum(String value, List<String> allowed, String field) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " is required");
        }
        String upper = value.trim().toUpperCase(Locale.ROOT);
        if (!allowed.contains(upper)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid " + field + ". Allowed: " + String.join(", ", allowed));
        }
        return upper;
    }

    private String formatInstant(Instant instant) {
        return instant != null ? DATE_FORMAT.format(instant) : "Flexible / Open";
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private Student getOrCreateStudent(Long userId) {
        return studentRepository.findByUserId(userId)
                .orElseGet(() -> studentRepository.save(Student.builder().user(getUser(userId)).build()));
    }

    private AssessmentSummaryDto toSummaryDto(Assessment a) {
        int qCount = questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(a.getId()).size();
        int assigned = assignmentRepository.findByAssessmentId(a.getId()).size();
        int attempts = attemptRepository.findByAssessmentIdOrderByUpdatedAtDesc(a.getId()).size();
        return new AssessmentSummaryDto(
                a.getId(), a.getTitle(), a.getDescription(), a.getAssessmentType(), a.getRoundType(),
                a.getInstructions(), a.getEvaluationCriteria(), a.getDurationMinutes(),
                a.getPassingScore(), a.getTotalMarks(), a.getScheduledStart(), a.getScheduledEnd(),
                a.isProctoringEnabled(), a.isScreenShareRequired(), a.getTabSwitchLimit(),
                a.getStatus(), a.isResultsPublished(), a.getResultsPublishedAt(),
                a.getCreatedBy().getName(), qCount, assigned, attempts, a.getCreatedAt()
        );
    }

    private StaffQuestionDto toStaffQuestionDto(AssessmentQuestion q) {
        List<TestCaseDto> allCases = testCaseRepository.findByQuestionIdOrderBySequenceNoAscIdAsc(q.getId()).stream()
                .map(tc -> new TestCaseDto(tc.getId(), tc.getSequenceNo(), tc.getInputData(), tc.getExpectedOutput(),
                        tc.isSample(), tc.getExplanation()))
                .toList();
        return new StaffQuestionDto(
                q.getId(), q.getSequenceNo(), q.getQuestionType(), q.getTitle(), q.getQuestionText(),
                q.getInputFormat(), q.getOutputFormat(), q.getConstraintsText(),
                q.getTimeLimitMs(), q.getMemoryLimitMb(), q.getTopic(),
                q.getMarks(), q.getOptionsJson(), q.getCorrectAnswer(), q.getTestCasesJson(), allCases, q.getEvaluationRubric()
        );
    }

    private StudentQuestionDto toStudentQuestionDto(AssessmentQuestion q) {
        // SECURITY: Only return SAMPLE test cases to students. Hidden test cases remain strictly server-side.
        List<TestCaseDto> sampleCases = testCaseRepository.findByQuestionIdAndSampleTrueOrderBySequenceNoAscIdAsc(q.getId()).stream()
                .map(tc -> new TestCaseDto(tc.getId(), tc.getSequenceNo(), tc.getInputData(), tc.getExpectedOutput(),
                        true, tc.getExplanation()))
                .toList();
        return new StudentQuestionDto(
                q.getId(), q.getSequenceNo(), q.getQuestionType(), q.getTitle(), q.getQuestionText(),
                q.getInputFormat(), q.getOutputFormat(), q.getConstraintsText(),
                q.getTimeLimitMs(), q.getMemoryLimitMb(), q.getTopic(),
                q.getMarks(), q.getOptionsJson(), sampleCases.isEmpty() ? q.getTestCasesJson() : null, sampleCases
        );
    }

    private AnswerDto toAnswerDto(AssessmentAnswer ans, boolean includeCorrectAnswer) {
        return new AnswerDto(
                ans.getId(),
                ans.getQuestion().getId(),
                ans.getQuestion().getQuestionText(),
                ans.getQuestion().getQuestionType(),
                ans.getQuestion().getTopic(),
                ans.getAnswerText(),
                ans.getSelectedOption(),
                ans.getCodeLanguage(),
                ans.getCodeSubmission(),
                includeCorrectAnswer ? ans.getScore() : null,
                ans.getMaxMarks(),
                includeCorrectAnswer ? ans.getStaffFeedback() : null,
                ans.isAutoGraded(),
                includeCorrectAnswer ? ans.getQuestion().getCorrectAnswer() : null
        );
    }

    private AttemptDetailDto toAttemptDetailDto(AssessmentAttempt a, boolean includeEvaluation) {
        List<AnswerDto> answers = answerRepository.findByAttemptId(a.getId()).stream()
                .map(ans -> toAnswerDto(ans, includeEvaluation))
                .toList();
        List<ProctoringEventDto> events = proctoringEventRepository.findByAttemptIdOrderByOccurredAtDesc(a.getId()).stream()
                .map(e -> new ProctoringEventDto(e.getId(), e.getEventType(), e.getSeverity(), e.getDetails(), e.getOccurredAt()))
                .toList();
        return new AttemptDetailDto(
                a.getId(),
                a.getAssessment().getId(),
                a.getAssessment().getTitle(),
                a.getAssessment().getRoundType(),
                a.getStudent().getId(),
                a.getStudent().getUser().getName(),
                a.getStudent().getUser().getEmail(),
                a.getStatus(),
                a.isProctoringConsentGiven(),
                a.getProctoringConsentAt(),
                a.isScreenShareConsented(),
                a.isScreenShareActive(),
                a.getStartedAt(),
                a.getExpiresAt(),
                a.getSubmittedAt(),
                a.getTabSwitchCount(),
                a.getSuspiciousEventsCount(),
                includeEvaluation ? a.getAutoScore() : null,
                includeEvaluation ? a.getStaffScore() : null,
                includeEvaluation ? a.getTotalScore() : null,
                a.getAssessment().getTotalMarks(),
                includeEvaluation ? a.getOverallFeedback() : null,
                includeEvaluation ? a.getPrivateStaffNotes() : null,
                includeEvaluation ? a.getScoreApproach() : null,
                includeEvaluation ? a.getScoreCorrectness() : null,
                includeEvaluation ? a.getScoreEfficiency() : null,
                includeEvaluation ? a.getScoreCommunication() : null,
                includeEvaluation ? a.getTimeComplexity() : null,
                includeEvaluation ? a.getSpaceComplexity() : null,
                a.getEvaluatedBy() != null ? a.getEvaluatedBy().getName() : null,
                a.getEvaluatedAt(),
                a.getAssessment().isResultsPublished(),
                answers,
                events
        );
    }

    private StudentAttemptSessionDto toStudentSessionDto(AssessmentAttempt attempt) {
        Assessment a = attempt.getAssessment();
        List<StudentQuestionDto> questions = questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(a.getId()).stream()
                .map(this::toStudentQuestionDto)
                .toList();
        List<AnswerDto> answers = answerRepository.findByAttemptId(attempt.getId()).stream()
                .map(ans -> toAnswerDto(ans, false))
                .toList();
        return new StudentAttemptSessionDto(
                attempt.getId(), a.getId(), a.getTitle(), a.getAssessmentType(), a.getRoundType(), a.getInstructions(),
                a.getDurationMinutes(), a.getTotalMarks(), a.isProctoringEnabled(),
                a.isScreenShareRequired(), a.getTabSwitchLimit(), attempt.getStatus(),
                attempt.isProctoringConsentGiven(), attempt.isScreenShareConsented(),
                attempt.getStartedAt(), attempt.getExpiresAt(), attempt.getTabSwitchCount(),
                codeExecutorClient.isConfigured(),
                questions, answers
        );
    }
}
