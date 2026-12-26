package com.careerpilot.codeexecution.service;

import com.careerpilot.codeexecution.dto.CodeExecutionDtos.CodeRunRequest;
import com.careerpilot.codeexecution.dto.CodeExecutionDtos.CodeRunResponse;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

class SelfHostedCodeExecutorClientTest {

    @Test
    void forwardsTokenAndMapsSuccessfulResponse() throws IOException {
        AtomicReference<String> receivedToken = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/execute", exchange -> {
            receivedToken.set(exchange.getRequestHeaders().getFirst("X-Executor-Token"));
            String resp = "{\"status\":\"OK\",\"stdout\":\"Hello CareerPilot\\n\",\"stderr\":\"\",\"executionTimeMs\":42}";
            byte[] bytes = resp.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
        server.start();
        try {
            SelfHostedCodeExecutorClient client = new SelfHostedCodeExecutorClient();
            ReflectionTestUtils.setField(client, "executorUrl", "http://127.0.0.1:" + server.getAddress().getPort());
            ReflectionTestUtils.setField(client, "executorToken", "internal-secret-123");

            CodeRunResponse res = client.run(new CodeRunRequest("print('Hello CareerPilot')", "python", ""));
            assertThat(receivedToken.get()).isEqualTo("internal-secret-123");
            assertThat(res.status()).isEqualTo("OK");
            assertThat(res.stdout()).isEqualTo("Hello CareerPilot\n");
            assertThat(res.executionTime()).isEqualTo(42L);
            assertThat(res.errorMessage()).isNull();
        } finally {
            server.stop(0);
        }
    }

    @Test
    void reportsUnavailableWhenExecutorIsNotRunning() {
        SelfHostedCodeExecutorClient client = new SelfHostedCodeExecutorClient();
        ReflectionTestUtils.setField(client, "executorUrl", "http://127.0.0.1:19999");

        CodeRunResponse res = client.run(new CodeRunRequest("print(1)", "python", ""));
        assertThat(res.status()).isEqualTo("EXECUTOR_UNAVAILABLE");
        assertThat(res.errorMessage()).contains("not reachable");
    }
}
