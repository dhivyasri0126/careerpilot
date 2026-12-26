package com.careerpilot.assessment.service;

import com.careerpilot.assessment.dto.AssessmentDtos.*;
import com.careerpilot.assessment.entity.*;
import com.careerpilot.assessment.repository.*;
import com.careerpilot.codeexecution.service.SelfHostedCodeExecutorClient;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CodeExecutionService {

    private static final Set<String> ALLOWED_LANGS = Set.of("JAVA", "PYTHON");

    private final SelfHostedCodeExecutorClient codeExecutorClient;
    private final AssessmentRepository assessmentRepository;
    private final AssessmentQuestionRepository questionRepository;
    private final CodingQuestionTestCaseRepository testCaseRepository;
    private final AssessmentAssignmentRepository assignmentRepository;
    private final AssessmentAttemptRepository attemptRepository;
    private final AssessmentAnswerRepository answerRepository;
    private final CodeSubmissionRepository submissionRepository;
    private final StudentRepository studentRepository;
    private final StaffService staffService;

    @Transactional
    public CodeExecutionResponseDto executeForStudent(Long userId, Long assessmentId, RunCodeRequest req) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student profile not found"));

        if (!assignmentRepository.existsByAssessmentIdAndStudentId(assessmentId, student.getId())) {
            throw new AccessDeniedException("You are not assigned to this assessment.");
        }

        Assessment assessment = assessmentRepository.findById(assessmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assessment not found"));
        AssessmentQuestion question = questionRepository.findById(req.questionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));

        if (!question.getAssessment().getId().equals(assessmentId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question does not belong to this assessment.");
        }

        String lang = req.language().trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_LANGS.contains(lang)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Language must be one of: JAVA, PYTHON");
        }
        String mode = "SUBMIT".equalsIgnoreCase(req.mode()) ? "SUBMIT" : "RUN";

        List<CodingQuestionTestCase> testCases = "RUN".equals(mode)
                ? testCaseRepository.findByQuestionIdAndSampleTrueOrderBySequenceNoAscIdAsc(question.getId())
                : testCaseRepository.findByQuestionIdOrderBySequenceNoAscIdAsc(question.getId());

        if (testCases.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "RUN".equals(mode)
                            ? "No sample test cases are configured for this question."
                            : "No test cases are configured for this question.");
        }

        int timeLimit = question.getTimeLimitMs() != null ? question.getTimeLimitMs() : 2000;
        int memoryLimit = question.getMemoryLimitMb() != null ? question.getMemoryLimitMb() : 256;

        int passed = 0;
        int maxTimeMs = 0;
        int maxMemoryKb = 0;
        String overallStatus = "ACCEPTED";
        String firstStderr = "";
        String firstStdout = "";
        List<SampleCaseResultDto> sampleResults = new ArrayList<>();

        for (int i = 0; i < testCases.size(); i++) {
            CodingQuestionTestCase tc = testCases.get(i);
            SelfHostedCodeExecutorClient.ExecutionOutcome out =
                    codeExecutorClient.execute(lang, req.sourceCode(), tc.getInputData(), timeLimit, memoryLimit);

            if (out.timeMs() != null) maxTimeMs = Math.max(maxTimeMs, out.timeMs());
            if (out.memoryKb() != null) maxMemoryKb = Math.max(maxMemoryKb, out.memoryKb());
            if (firstStdout.isEmpty() && out.stdout() != null) firstStdout = out.stdout();
            if (firstStderr.isEmpty() && out.stderr() != null && !out.stderr().isBlank()) firstStderr = out.stderr();

            if ("EXECUTOR_UNAVAILABLE".equals(out.status())) {
                overallStatus = "EXECUTOR_UNAVAILABLE";
                firstStderr = out.stderr();
                break;
            }
            if ("COMPILATION_ERROR".equals(out.status())
                    || "RUNTIME_ERROR".equals(out.status())
                    || "TIME_LIMIT_EXCEEDED".equals(out.status())) {
                overallStatus = out.status();
                if (tc.isSample()) {
                    sampleResults.add(new SampleCaseResultDto(
                            i + 1, false, tc.getInputData(), tc.getExpectedOutput(), out.stdout(), out.stderr(), out.timeMs()));
                }
                if ("COMPILATION_ERROR".equals(out.status())) {
                    break;
                }
                continue;
            }

            boolean match = normalizeOutput(out.stdout()).equals(normalizeOutput(tc.getExpectedOutput()));
            if (match) {
                passed++;
            } else if ("ACCEPTED".equals(overallStatus)) {
                overallStatus = "WRONG_ANSWER";
            }

            // CRITICAL: Only reveal input/expected/actual for SAMPLE test cases, never hidden!
            if (tc.isSample()) {
                sampleResults.add(new SampleCaseResultDto(
                        i + 1, match, tc.getInputData(), tc.getExpectedOutput(), out.stdout(), out.stderr(), out.timeMs()));
            }
        }

        int total = testCases.size();
        BigDecimal score = (question.getMarks() != null && total > 0 && !"EXECUTOR_UNAVAILABLE".equals(overallStatus))
                ? question.getMarks().multiply(BigDecimal.valueOf(passed)).divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        CodeSubmission sub = submissionRepository.save(CodeSubmission.builder()
                .assessment(assessment)
                .question(question)
                .student(student)
                .language(lang)
                .sourceCode(req.sourceCode())
                .submissionMode(mode)
                .status(overallStatus)
                .passedCount(passed)
                .totalCount(total)
                .executionTimeMs(maxTimeMs > 0 ? maxTimeMs : null)
                .memoryKb(maxMemoryKb > 0 ? maxMemoryKb : null)
                .score(score)
                .stdoutPreview(truncate(firstStdout, 1000))
                .stderrPreview(truncate(firstStderr, 2000))
                .build());

        // On SUBMIT, persist student's latest code + auto-graded score on their attempt answer
        if ("SUBMIT".equals(mode) && !"EXECUTOR_UNAVAILABLE".equals(overallStatus)) {
            attemptRepository.findByAssessmentIdAndStudentId(assessmentId, student.getId()).ifPresent(attempt -> {
                AssessmentAnswer answer = answerRepository.findByAttemptIdAndQuestionId(attempt.getId(), question.getId())
                        .orElseGet(() -> AssessmentAnswer.builder()
                                .attempt(attempt)
                                .question(question)
                                .build());
                answer.setCodeLanguage(lang);
                answer.setCodeSubmission(req.sourceCode());
                answer.setScore(score);
                answer.setAutoGraded(true);
                answerRepository.save(answer);
            });
        }

        String message = switch (overallStatus) {
            case "ACCEPTED" -> passed + "/" + total + " test cases passed!";
            case "EXECUTOR_UNAVAILABLE" -> firstStderr;
            case "COMPILATION_ERROR" -> "Compilation error — inspect compiler output below.";
            case "TIME_LIMIT_EXCEEDED" -> "Time limit exceeded (" + passed + "/" + total + " passed).";
            case "RUNTIME_ERROR" -> "Runtime error (" + passed + "/" + total + " passed).";
            default -> "Wrong answer (" + passed + "/" + total + " passed).";
        };

        return new CodeExecutionResponseDto(
                sub.getId(), mode, lang, overallStatus, passed, total,
                sub.getExecutionTimeMs(), sub.getMemoryKb(), score, message,
                firstStderr, sampleResults, sub.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<CodeSubmissionHistoryDto> getMySubmissions(Long userId, Long assessmentId, Long questionId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student profile not found"));
        return submissionRepository
                .findTop20ByAssessmentIdAndQuestionIdAndStudentIdOrderByCreatedAtDesc(assessmentId, questionId, student.getId())
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CodeSubmissionHistoryDto> getStudentSubmissionsForStaff(
            Long staffUserId, boolean isSuperAdmin, Long assessmentId, Long studentId) {
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        return submissionRepository
                .findTop20ByAssessmentIdAndStudentIdOrderByCreatedAtDesc(assessmentId, studentId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private String normalizeOutput(String raw) {
        if (raw == null) return "";
        return raw.replace("\r\n", "\n").trim();
    }

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() > max ? s.substring(0, max) : s;
    }

    private CodeSubmissionHistoryDto toDto(CodeSubmission s) {
        return new CodeSubmissionHistoryDto(
                s.getId(), s.getQuestion().getId(), s.getLanguage(), s.getSubmissionMode(),
                s.getStatus(), s.getPassedCount(), s.getTotalCount(),
                s.getExecutionTimeMs(), s.getMemoryKb(), s.getScore(),
                s.getSourceCode(), s.getCreatedAt());
    }
}
