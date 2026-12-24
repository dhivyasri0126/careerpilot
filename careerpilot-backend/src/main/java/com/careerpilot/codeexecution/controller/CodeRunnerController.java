package com.careerpilot.codeexecution.controller;

import com.careerpilot.assessment.entity.AssessmentQuestion;
import com.careerpilot.assessment.entity.CodingQuestionTestCase;
import com.careerpilot.assessment.repository.AssessmentQuestionRepository;
import com.careerpilot.assessment.repository.CodingQuestionTestCaseRepository;
import com.careerpilot.codeexecution.dto.CodeExecutionDtos.CodeRunRequest;
import com.careerpilot.codeexecution.dto.CodeExecutionDtos.CodeRunResponse;
import com.careerpilot.codeexecution.dto.CodeExecutionDtos.CodeSubmitRequest;
import com.careerpilot.codeexecution.dto.CodeExecutionDtos.CodeSubmitResponse;
import com.careerpilot.codeexecution.service.SelfHostedCodeExecutorClient;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/code")
@RequiredArgsConstructor
public class CodeRunnerController {

    private final SelfHostedCodeExecutorClient executorClient;
    private final AssessmentQuestionRepository questionRepository;
    private final CodingQuestionTestCaseRepository testCaseRepository;

    @PostMapping("/run")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CodeRunResponse> runCode(@Valid @RequestBody CodeRunRequest request) {
        return ResponseEntity.ok(executorClient.run(request));
    }

    /**
     * Evaluates submitted code against backend-only test cases stored in PostgreSQL.
     * Hidden test case inputs and expected outputs are NEVER returned in the response.
     */
    @PostMapping("/submit")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CodeSubmitResponse> submitCode(@Valid @RequestBody CodeSubmitRequest request) {
        AssessmentQuestion question = questionRepository.findById(request.questionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));
        List<CodingQuestionTestCase> testCases = testCaseRepository
                .findByQuestionIdOrderBySequenceNoAscIdAsc(question.getId());
        if (testCases.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No test cases configured for this question.");
        }

        int timeLimit = question.getTimeLimitMs() != null ? question.getTimeLimitMs() : 2000;
        int memoryLimit = question.getMemoryLimitMb() != null ? question.getMemoryLimitMb() : 256;

        int passed = 0;
        long maxTime = 0L;
        String verdict = "Accepted";
        String errorMessage = null;

        for (CodingQuestionTestCase tc : testCases) {
            SelfHostedCodeExecutorClient.ExecutionOutcome out = executorClient.execute(
                    request.language(), request.sourceCode(), tc.getInputData(), timeLimit, memoryLimit);
            if (out.timeMs() != null) {
                maxTime = Math.max(maxTime, out.timeMs());
            }

            if ("EXECUTOR_UNAVAILABLE".equals(out.status())) {
                verdict = "Executor Unavailable";
                errorMessage = out.stderr();
                break;
            }
            if ("COMPILATION_ERROR".equals(out.status())) {
                verdict = "Compilation Error";
                errorMessage = out.stderr();
                break;
            }
            if ("TIME_LIMIT_EXCEEDED".equals(out.status())) {
                verdict = "Time Limit Exceeded";
                errorMessage = "Time limit exceeded";
                continue;
            }
            if ("RUNTIME_ERROR".equals(out.status()) || "MEMORY_LIMIT_EXCEEDED".equals(out.status())) {
                verdict = "Runtime Error";
                if (errorMessage == null && out.stderr() != null && !out.stderr().isBlank()) {
                    errorMessage = out.stderr();
                }
                continue;
            }

            if (normalize(out.stdout()).equals(normalize(tc.getExpectedOutput()))) {
                passed++;
            } else if ("Accepted".equals(verdict)) {
                verdict = "Wrong Answer";
            }
        }

        return ResponseEntity.ok(new CodeSubmitResponse(verdict, passed, testCases.size(), maxTime, errorMessage));
    }

    private String normalize(String raw) {
        return raw == null ? "" : raw.replace("\r\n", "\n").trim();
    }
}
