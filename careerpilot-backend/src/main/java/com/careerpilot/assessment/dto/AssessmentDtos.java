package com.careerpilot.assessment.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class AssessmentDtos {

    private AssessmentDtos() {}

    public record TestCaseInput(
            @NotBlank(message = "Test case input is required") String inputData,
            @NotBlank(message = "Expected output is required") String expectedOutput,
            boolean sample,
            String explanation
    ) {}

    public record TestCaseDto(
            Long id,
            Integer sequenceNo,
            String inputData,
            String expectedOutput,
            boolean sample,
            String explanation
    ) {}

    public record CreateAssessmentRequest(
            @NotBlank(message = "Title is required") String title,
            String description,
            @NotBlank(message = "Assessment type is required") String assessmentType,
            @NotBlank(message = "Round type is required") String roundType,
            String instructions,
            String evaluationCriteria,
            @NotNull @Min(1) Integer durationMinutes,
            BigDecimal passingScore,
            Instant scheduledStart,
            Instant scheduledEnd,
            Boolean proctoringEnabled,
            Boolean screenShareRequired,
            Integer tabSwitchLimit
    ) {}

    public record UpdateAssessmentScheduleRequest(
            Instant scheduledStart,
            Instant scheduledEnd,
            Integer durationMinutes,
            String instructions
    ) {}

    public record CreateQuestionRequest(
            Integer sequenceNo,
            @NotBlank(message = "Question type is required") String questionType,
            String title,
            @NotBlank(message = "Question text is required") String questionText,
            String inputFormat,
            String outputFormat,
            String constraintsText,
            Integer timeLimitMs,
            Integer memoryLimitMb,
            String topic,
            @NotNull @Min(0) BigDecimal marks,
            String optionsJson,
            String correctAnswer,
            String testCasesJson,
            List<TestCaseInput> testCases,
            String evaluationRubric
    ) {}

    public record RunCodeRequest(
            @NotNull Long questionId,
            @NotBlank String language,
            @NotBlank String sourceCode,
            String mode // RUN or SUBMIT
    ) {}

    public record SampleCaseResultDto(
            int caseNumber,
            boolean passed,
            String input,
            String expectedOutput,
            String actualOutput,
            String stderr,
            Integer timeMs
    ) {}

    public record CodeExecutionResponseDto(
            Long submissionId,
            String mode,
            String language,
            String status,
            int passedCount,
            int totalCount,
            Integer executionTimeMs,
            Integer memoryKb,
            BigDecimal score,
            String message,
            String stderr,
            List<SampleCaseResultDto> sampleResults,
            Instant createdAt
    ) {}

    public record CodeSubmissionHistoryDto(
            Long id,
            Long questionId,
            String language,
            String submissionMode,
            String status,
            int passedCount,
            int totalCount,
            Integer executionTimeMs,
            Integer memoryKb,
            BigDecimal score,
            String sourceCode,
            Instant createdAt
    ) {}

    public record RoomSignalRequest(
            @NotBlank String signalType, // OFFER, ANSWER, ICE, CHAT, STATUS
            @NotBlank String payload
    ) {}

    public record RoomSignalDto(
            Long id,
            Long attemptId,
            Long senderUserId,
            String senderName,
            String senderRole,
            String signalType,
            String payload,
            Instant createdAt
    ) {}

    public record AssignAssessmentRequest(
            List<Long> studentIds,
            String targetBatch
    ) {}

    public record StartAttemptRequest(
            boolean proctoringConsentGiven,
            boolean screenShareConsented
    ) {}

    public record SaveAnswerRequest(
            @NotNull Long questionId,
            String answerText,
            String selectedOption,
            String codeLanguage,
            String codeSubmission
    ) {}

    public record ProctoringEventRequest(
            @NotBlank String eventType,
            String severity,
            String details
    ) {}

    public record EvaluateAnswerItem(
            @NotNull Long answerId,
            @NotNull BigDecimal score,
            String staffFeedback
    ) {}

    public record EvaluateAttemptRequest(
            List<EvaluateAnswerItem> answers,
            String overallFeedback,
            String privateStaffNotes,
            BigDecimal scoreApproach,
            BigDecimal scoreCorrectness,
            BigDecimal scoreEfficiency,
            BigDecimal scoreCommunication,
            String timeComplexity,
            String spaceComplexity
    ) {}

    // Staff view of question (includes correct answer & ALL sample+hidden test cases)
    public record StaffQuestionDto(
            Long id,
            Integer sequenceNo,
            String questionType,
            String title,
            String questionText,
            String inputFormat,
            String outputFormat,
            String constraintsText,
            Integer timeLimitMs,
            Integer memoryLimitMb,
            String topic,
            BigDecimal marks,
            String optionsJson,
            String correctAnswer,
            String testCasesJson,
            List<TestCaseDto> testCases,
            String evaluationRubric
    ) {}

    // Student-safe view of question (ONLY sample test cases, NEVER hidden inputs/answers)
    public record StudentQuestionDto(
            Long id,
            Integer sequenceNo,
            String questionType,
            String title,
            String questionText,
            String inputFormat,
            String outputFormat,
            String constraintsText,
            Integer timeLimitMs,
            Integer memoryLimitMb,
            String topic,
            BigDecimal marks,
            String optionsJson,
            String testCasesJson,
            List<TestCaseDto> sampleTestCases
    ) {}

    public record AssessmentSummaryDto(
            Long id,
            String title,
            String description,
            String assessmentType,
            String roundType,
            String instructions,
            String evaluationCriteria,
            Integer durationMinutes,
            BigDecimal passingScore,
            BigDecimal totalMarks,
            Instant scheduledStart,
            Instant scheduledEnd,
            boolean proctoringEnabled,
            boolean screenShareRequired,
            Integer tabSwitchLimit,
            String status,
            boolean resultsPublished,
            Instant resultsPublishedAt,
            String createdByName,
            int questionCount,
            int assignedCount,
            int attemptCount,
            Instant createdAt
    ) {}

    public record StudentAssessmentListItemDto(
            Long assessmentId,
            String title,
            String description,
            String assessmentType,
            String roundType,
            String instructions,
            Integer durationMinutes,
            BigDecimal totalMarks,
            Instant scheduledStart,
            Instant scheduledEnd,
            boolean proctoringEnabled,
            boolean screenShareRequired,
            Integer tabSwitchLimit,
            String assessmentStatus,
            boolean resultsPublished,
            Long attemptId,
            String attemptStatus,
            Instant expiresAt,
            BigDecimal totalScore,
            String overallFeedback,
            Integer tabSwitchCount
    ) {}

    public record AnswerDto(
            Long id,
            Long questionId,
            String questionText,
            String questionType,
            String topic,
            String answerText,
            String selectedOption,
            String codeLanguage,
            String codeSubmission,
            BigDecimal score,
            BigDecimal maxMarks,
            String staffFeedback,
            boolean autoGraded,
            String correctAnswer
    ) {}

    public record ProctoringEventDto(
            Long id,
            String eventType,
            String severity,
            String details,
            Instant occurredAt
    ) {}

    public record AttemptDetailDto(
            Long id,
            Long assessmentId,
            String assessmentTitle,
            String roundType,
            Long studentId,
            String studentName,
            String studentEmail,
            String status,
            boolean proctoringConsentGiven,
            Instant proctoringConsentAt,
            boolean screenShareConsented,
            boolean screenShareActive,
            Instant startedAt,
            Instant expiresAt,
            Instant submittedAt,
            Integer tabSwitchCount,
            Integer suspiciousEventsCount,
            BigDecimal autoScore,
            BigDecimal staffScore,
            BigDecimal totalScore,
            BigDecimal totalMarks,
            String overallFeedback,
            String privateStaffNotes,
            BigDecimal scoreApproach,
            BigDecimal scoreCorrectness,
            BigDecimal scoreEfficiency,
            BigDecimal scoreCommunication,
            String timeComplexity,
            String spaceComplexity,
            String evaluatedByName,
            Instant evaluatedAt,
            boolean resultsPublished,
            List<AnswerDto> answers,
            List<ProctoringEventDto> proctoringEvents
    ) {}

    public record StudentAttemptSessionDto(
            Long attemptId,
            Long assessmentId,
            String title,
            String assessmentType,
            String roundType,
            String instructions,
            Integer durationMinutes,
            BigDecimal totalMarks,
            boolean proctoringEnabled,
            boolean screenShareRequired,
            Integer tabSwitchLimit,
            String status,
            boolean proctoringConsentGiven,
            boolean screenShareConsented,
            Instant startedAt,
            Instant expiresAt,
            Integer tabSwitchCount,
            boolean codeExecutorConfigured,
            List<StudentQuestionDto> questions,
            List<AnswerDto> answers
    ) {}
}
