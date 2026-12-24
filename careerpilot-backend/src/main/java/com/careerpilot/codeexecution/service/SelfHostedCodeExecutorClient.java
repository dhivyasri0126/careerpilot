package com.careerpilot.codeexecution.service;

import com.careerpilot.codeexecution.dto.CodeExecutionDtos.CodeRunRequest;
import com.careerpilot.codeexecution.dto.CodeExecutionDtos.CodeRunResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Calls CareerPilot's separate self-owned code execution microservice over internal HTTP.
 * Student code NEVER runs inside the Spring Boot JVM.
 */
@Slf4j
@Service
public class SelfHostedCodeExecutorClient {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .build();

    @Value("${app.executor.url:http://127.0.0.1:8090}")
    private String executorUrl;

    @Value("${app.executor.token:}")
    private String executorToken;

    public boolean isConfigured() {
        return executorUrl != null && !executorUrl.isBlank();
    }

    public record ExecutionOutcome(
            String status, // OK, COMPILATION_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, MEMORY_LIMIT_EXCEEDED, EXECUTOR_UNAVAILABLE
            String stdout,
            String stderr,
            Integer timeMs,
            Integer memoryKb
    ) {}

    public ExecutionOutcome execute(
            String language,
            String sourceCode,
            String stdin,
            int timeLimitMs,
            int memoryLimitMb) {
        if (!isConfigured()) {
            return new ExecutionOutcome(
                    "EXECUTOR_UNAVAILABLE",
                    "",
                    "Self-hosted code executor is not configured. Set CODE_EXECUTOR_URL on the backend.",
                    null,
                    null
            );
        }

        String baseUrl = executorUrl.endsWith("/")
                ? executorUrl.substring(0, executorUrl.length() - 1)
                : executorUrl;

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("language", language != null ? language.trim().toLowerCase(Locale.ROOT) : "");
        payload.put("sourceCode", sourceCode != null ? sourceCode : "");
        payload.put("stdin", stdin != null ? stdin : "");
        payload.put("timeLimitMs", timeLimitMs);
        payload.put("memoryLimitMb", memoryLimitMb);

        try {
            String jsonBody = objectMapper.writeValueAsString(payload);
            HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(baseUrl + "/execute"))
                    .timeout(Duration.ofSeconds(20))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody));

            if (executorToken != null && !executorToken.isBlank()) {
                builder.header("X-Executor-Token", executorToken.trim());
            }

            HttpResponse<String> response = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            JsonNode root = objectMapper.readTree(response.body());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String err = root.path("error").asText("Executor returned HTTP " + response.statusCode());
                return new ExecutionOutcome("RUNTIME_ERROR", "", err, 0, null);
            }

            String status = root.path("status").asText("SYSTEM_ERROR");
            String stdout = root.path("stdout").asText("");
            String stderr = root.path("stderr").asText("");
            Integer timeMs = root.path("executionTimeMs").isNumber() ? root.path("executionTimeMs").asInt() : null;
            Integer memoryKb = root.path("memoryKb").isNumber() ? root.path("memoryKb").asInt() : null;
            return new ExecutionOutcome(status, stdout, stderr, timeMs, memoryKb);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return new ExecutionOutcome("EXECUTOR_UNAVAILABLE", "", "Code execution interrupted.", null, null);
        } catch (Exception ex) {
            log.warn("Self-hosted executor unreachable at {}: {}", baseUrl, ex.getMessage());
            return new ExecutionOutcome(
                    "EXECUTOR_UNAVAILABLE",
                    "",
                    "Self-hosted code executor is not reachable at " + baseUrl
                            + ". Start careerpilot-code-executor/server.py first.",
                    null,
                    null
            );
        }
    }

    public CodeRunResponse run(CodeRunRequest request) {
        ExecutionOutcome out = execute(request.language(), request.sourceCode(), request.input(), 2000, 256);
        long execTime = out.timeMs() != null ? out.timeMs().longValue() : 0L;
        String errorMessage = "OK".equals(out.status()) ? null
                : (!out.stderr().isBlank() ? out.stderr() : out.status());
        return new CodeRunResponse(out.stdout(), out.stderr(), out.status(), execTime, errorMessage);
    }
}
