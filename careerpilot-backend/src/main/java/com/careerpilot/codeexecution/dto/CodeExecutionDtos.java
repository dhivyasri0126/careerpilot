package com.careerpilot.codeexecution.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class CodeExecutionDtos {

    private CodeExecutionDtos() {}

    public record CodeRunRequest(
            @NotBlank(message = "sourceCode is required")
            @Size(max = 65536, message = "sourceCode exceeds 64KB limit")
            String sourceCode,

            @NotBlank(message = "language is required")
            String language,

            @Size(max = 65536, message = "input exceeds 64KB limit")
            String input
    ) {}

    public record CodeRunResponse(
            String stdout,
            String stderr,
            String status,
            Long executionTime,
            String errorMessage
    ) {}

    public record CodeSubmitRequest(
            @NotNull(message = "questionId is required")
            Long questionId,

            @NotBlank(message = "sourceCode is required")
            @Size(max = 65536, message = "sourceCode exceeds 64KB limit")
            String sourceCode,

            @NotBlank(message = "language is required")
            String language
    ) {}

    public record CodeSubmitResponse(
            String verdict, // Accepted, Wrong Answer, Compilation Error, Runtime Error, Time Limit Exceeded, Executor Unavailable
            int passedCount,
            int totalCount,
            Long executionTime,
            String errorMessage
    ) {}
}
