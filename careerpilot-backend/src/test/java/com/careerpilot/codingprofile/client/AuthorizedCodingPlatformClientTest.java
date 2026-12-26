package com.careerpilot.codingprofile.client;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AuthorizedCodingPlatformClientTest {

    @Test
    void fetchesGfgAndHackerRankJsonFromConfiguredEndpoints() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/gfg/asha", exchange -> {
            String json = "{\"totalProblemsSolved\":140,\"Easy\":60,\"Medium\":55,\"Hard\":15,\"Basic\":10,\"codingScore\":420,\"currentStreak\":12}";
            byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
        server.createContext("/hr", exchange -> {
            String json = "{\"model\":{\"solved\":85,\"score\":1200,\"badgesCount\":5,\"rating\":1720}}";
            byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
        server.createContext("/partial", exchange -> {
            byte[] bytes = "{\"score\":120}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
        server.createContext("/limited", exchange -> {
            exchange.sendResponseHeaders(429, -1);
            exchange.close();
        });
        server.start();
        try {
            int port = server.getAddress().getPort();
            AuthorizedCodingPlatformClient client = new AuthorizedCodingPlatformClient();

            var gfg = client.fetch("GEEKSFORGEEKS", "http://127.0.0.1:" + port + "/gfg/{username}", "", "asha");
            assertThat(gfg.totalSolved()).isEqualTo(140);
            assertThat(gfg.easySolved()).isEqualTo(70); // 60 Easy + 10 Basic
            assertThat(gfg.mediumSolved()).isEqualTo(55);
            assertThat(gfg.hardSolved()).isEqualTo(15);
            assertThat(gfg.score()).isEqualTo(420);
            assertThat(gfg.activeDays()).isNull();

            var hr = client.fetch("HACKERRANK", "http://127.0.0.1:" + port + "/hr?user={username}", "tok", "asha");
            assertThat(hr.totalSolved()).isEqualTo(85);
            assertThat(hr.score()).isEqualTo(1200);
            assertThat(hr.badgesCount()).isEqualTo(5);
            assertThat(hr.contestRating().intValue()).isEqualTo(1720);

            var partial = client.fetch("HACKERRANK", "http://127.0.0.1:" + port + "/partial", "", "asha");
            assertThat(partial.score()).isEqualTo(120);
            assertThat(partial.totalSolved()).isNull();
            assertThat(partial.easySolved()).isNull();
            assertThat(partial.activeDays()).isNull();

            assertThatThrownBy(() -> client.fetch(
                    "HACKERRANK", "http://127.0.0.1:" + port + "/limited", "", "asha"))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("rate limit");
        } finally {
            server.stop(0);
        }
    }

    @Test
    void rejectsResponsesWithoutSupportedStatistics() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/empty", exchange -> {
            byte[] bytes = "{\"profile\":\"asha\"}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
        server.start();
        try {
            String url = "http://127.0.0.1:" + server.getAddress().getPort() + "/empty";
            assertThatThrownBy(() -> new AuthorizedCodingPlatformClient()
                    .fetch("GEEKSFORGEEKS", url, "", "asha"))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("no supported statistics");
        } finally {
            server.stop(0);
        }
    }

    @Test
    void rejectsWhenNotConfigured() {
        AuthorizedCodingPlatformClient client = new AuthorizedCodingPlatformClient();
        assertThatThrownBy(() -> client.fetch("GEEKSFORGEEKS", "", "", "asha"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("No authorized API endpoint configured");
    }
}
