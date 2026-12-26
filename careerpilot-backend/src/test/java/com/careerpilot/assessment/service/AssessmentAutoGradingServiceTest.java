package com.careerpilot.assessment.service;

import com.careerpilot.assessment.dto.AssessmentDtos.CodeExecutionResponseDto;
import com.careerpilot.assessment.dto.AssessmentDtos.RunCodeRequest;
import com.careerpilot.assessment.entity.*;
import com.careerpilot.assessment.repository.*;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.codeexecution.service.SelfHostedCodeExecutorClient;
import com.careerpilot.notification.service.NotificationService;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AssessmentAutoGradingServiceTest {

    @Mock private AssessmentRepository assessmentRepository;
    @Mock private AssessmentQuestionRepository questionRepository;
    @Mock private AssessmentAssignmentRepository assignmentRepository;
    @Mock private AssessmentAttemptRepository attemptRepository;
    @Mock private AssessmentAnswerRepository answerRepository;
    @Mock private ProctoringEventRepository proctoringEventRepository;
    @Mock private CodingQuestionTestCaseRepository testCaseRepository;
    @Mock private InterviewRoomSignalRepository signalRepository;
    @Mock private SelfHostedCodeExecutorClient codeExecutorClient;
    @Mock private CodeExecutionService codeExecutionService;
    @Mock private StudentRepository studentRepository;
    @Mock private UserRepository userRepository;
    @Mock private StaffService staffService;
    @Mock private NotificationService notificationService;
    @InjectMocks private AssessmentService assessmentService;

    private Assessment assessment;
    private Student student;
    private AssessmentAttempt attempt;
    private List<AssessmentAnswer> answers;

    @BeforeEach
    void setUp() {
        User user = User.builder().id(7L).name("Student").email("student@example.test").build();
        student = Student.builder().id(1L).user(user).build();
        assessment = Assessment.builder()
                .id(3L)
                .title("Coding assessment")
                .roundType("CODING")
                .totalMarks(new BigDecimal("20"))
                .build();
        attempt = AssessmentAttempt.builder()
                .id(5L)
                .assessment(assessment)
                .student(student)
                .status("IN_PROGRESS")
                .staffScore(BigDecimal.ZERO)
                .build();
        answers = new ArrayList<>();

        when(studentRepository.findByUserId(7L)).thenReturn(Optional.of(student));
        when(attemptRepository.findByAssessmentIdAndStudentId(3L, 1L)).thenReturn(Optional.of(attempt));
        when(answerRepository.findByAttemptId(5L)).thenReturn(answers);
        when(attemptRepository.save(any(AssessmentAttempt.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(proctoringEventRepository.findByAttemptIdOrderByOccurredAtDesc(5L)).thenReturn(List.of());
        when(questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(3L)).thenAnswer(invocation ->
                answers.stream().map(AssessmentAnswer::getQuestion).distinct().toList());
    }

    @Test
    void automaticallyGradesCodingAndMcqAnswersAndCompletesAttempt() {
        AssessmentQuestion coding = question(11L, "CODING", "10");
        AssessmentQuestion mcq = question(12L, "MCQ", "10");
        mcq.setCorrectAnswer("Option A");
        AssessmentAnswer codeAnswer = AssessmentAnswer.builder()
                .id(21L)
                .attempt(attempt)
                .question(coding)
                .maxMarks(coding.getMarks())
                .codeLanguage("JAVA")
                .codeSubmission("public class Main {}")
                .build();
        AssessmentAnswer mcqAnswer = AssessmentAnswer.builder()
                .id(22L)
                .attempt(attempt)
                .question(mcq)
                .maxMarks(mcq.getMarks())
                .selectedOption("option a")
                .build();
        answers.addAll(List.of(codeAnswer, mcqAnswer));
        when(questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(3L))
                .thenReturn(List.of(coding, mcq));
        when(testCaseRepository.findByQuestionIdOrderBySequenceNoAscIdAsc(11L))
                .thenReturn(List.of(CodingQuestionTestCase.builder().build()));
        when(codeExecutionService.executeForStudent(eq(7L), eq(3L), any(RunCodeRequest.class)))
                .thenReturn(codeResult("ACCEPTED", new BigDecimal("8")));

        var result = assessmentService.submitAttempt(7L, 3L, false);

        ArgumentCaptor<RunCodeRequest> requestCaptor = ArgumentCaptor.forClass(RunCodeRequest.class);
        verify(codeExecutionService).executeForStudent(eq(7L), eq(3L), requestCaptor.capture());
        assertThat(requestCaptor.getValue().mode()).isEqualTo("SUBMIT");
        assertThat(requestCaptor.getValue().questionId()).isEqualTo(11L);
        assertThat(codeAnswer.isAutoGraded()).isTrue();
        assertThat(codeAnswer.getScore()).isEqualByComparingTo("8");
        assertThat(mcqAnswer.isAutoGraded()).isTrue();
        assertThat(mcqAnswer.getScore()).isEqualByComparingTo("10");
        assertThat(result.status()).isEqualTo("EVALUATED");
        assertThat(attempt.getAutoScore()).isEqualByComparingTo("18");
    }

    @Test
    void leavesFreeResponseForStaffReviewAfterAutoGradingObjectiveAnswers() {
        AssessmentQuestion mcq = question(12L, "MCQ", "10");
        mcq.setCorrectAnswer("Option A");
        AssessmentQuestion shortAnswer = question(13L, "SHORT_ANSWER", "10");
        AssessmentAnswer mcqAnswer = AssessmentAnswer.builder()
                .id(22L)
                .attempt(attempt)
                .question(mcq)
                .maxMarks(mcq.getMarks())
                .selectedOption("Option A")
                .build();
        AssessmentAnswer textAnswer = AssessmentAnswer.builder()
                .id(23L)
                .attempt(attempt)
                .question(shortAnswer)
                .maxMarks(shortAnswer.getMarks())
                .answerText("A written response")
                .build();
        answers.addAll(List.of(mcqAnswer, textAnswer));
        when(questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(3L))
                .thenReturn(List.of(mcq, shortAnswer));

        var result = assessmentService.submitAttempt(7L, 3L, false);

        assertThat(mcqAnswer.isAutoGraded()).isTrue();
        assertThat(mcqAnswer.getScore()).isEqualByComparingTo("10");
        assertThat(textAnswer.isAutoGraded()).isFalse();
        assertThat(result.status()).isEqualTo("SUBMITTED");
        assertThat(attempt.getAutoScore()).isEqualByComparingTo("10");
    }

    @Test
    void leavesCodingAnswerForReviewWhenExecutorIsUnavailable() {
        AssessmentQuestion coding = question(11L, "CODING", "10");
        AssessmentAnswer codeAnswer = AssessmentAnswer.builder()
                .id(21L)
                .attempt(attempt)
                .question(coding)
                .maxMarks(coding.getMarks())
                .codeLanguage("JAVA")
                .codeSubmission("public class Main {}")
                .build();
        answers.add(codeAnswer);
        when(questionRepository.findByAssessmentIdOrderBySequenceNoAscIdAsc(3L)).thenReturn(List.of(coding));
        when(testCaseRepository.findByQuestionIdOrderBySequenceNoAscIdAsc(11L))
                .thenReturn(List.of(CodingQuestionTestCase.builder().build()));
        when(codeExecutionService.executeForStudent(eq(7L), eq(3L), any(RunCodeRequest.class)))
                .thenReturn(codeResult("EXECUTOR_UNAVAILABLE", BigDecimal.ZERO));

        var result = assessmentService.submitAttempt(7L, 3L, false);

        assertThat(codeAnswer.isAutoGraded()).isFalse();
        assertThat(codeAnswer.getScore()).isNull();
        assertThat(result.status()).isEqualTo("SUBMITTED");
        assertThat(attempt.getAutoScore()).isZero();
    }

    private AssessmentQuestion question(Long id, String type, String marks) {
        return AssessmentQuestion.builder()
                .id(id)
                .assessment(assessment)
                .questionType(type)
                .questionText(type + " question")
                .marks(new BigDecimal(marks))
                .build();
    }

    private CodeExecutionResponseDto codeResult(String status, BigDecimal score) {
        return new CodeExecutionResponseDto(
                1L, "SUBMIT", "JAVA", status, 1, 1, 20, null,
                score, status, "", List.of(), Instant.now());
    }
}
