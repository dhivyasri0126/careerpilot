package com.careerpilot.codingprofile.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * Fetches JSON profile statistics from administrator-configured authorized endpoints
 * for GeeksforGeeks (GFG_API_URL) and HackerRank (HACKERRANK_API_URL).
 * Never scrapes HTML pages or bypasses anti-bot protections.
 */
@Slf4j
@Component
public class AuthorizedCodingPlatformClient {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public record ExternalPlatformStats(
            Integer easySolved,
            Integer mediumSolved,
            Integer hardSolved,
            Integer totalSolved,
            BigDecimal contestRating,
            Integer globalRank,
            Integer score,
            Integer badgesCount,
            Integer activeDays,
            String activitySummary
    ) {}

    public ExternalPlatformStats fetch(String platform, String apiUrlTemplate, String apiKey, String username) {
        if (apiUrlTemplate == null || apiUrlTemplate.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_IMPLEMENTED,
                    "No authorized API endpoint configured for " + platform + ".");
        }
        if (username == null || username.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Could not extract " + platform + " username from profile URL.");
        }

        String encodedUser = URLEncoder.encode(username.trim(), StandardCharsets.UTF_8);
        String resolvedUrl = apiUrlTemplate.contains("{username}")
                ? apiUrlTemplate.replace("{username}", encodedUser)
                : (apiUrlTemplate.endsWith("/") ? apiUrlTemplate + encodedUser : apiUrlTemplate + "/" + encodedUser);

        URI uri;
        try {
            uri = URI.create(resolvedUrl);
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Configured " + platform + " API URL is invalid.", ex);
        }

        HttpRequest.Builder builder = HttpRequest.newBuilder(uri)
                .timeout(Duration.ofSeconds(12))
                .header("Accept", "application/json")
                .header("User-Agent", "CareerPilot-Placement-Platform")
                .GET();
        if (apiKey != null && !apiKey.isBlank()) {
            builder.header("Authorization", "Bearer " + apiKey.trim());
        }

        HttpResponse<String> response;
        try {
            response = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    platform + " API request interrupted.", ex);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Configured " + platform + " API endpoint is unreachable: " + ex.getMessage(), ex);
        }

        if (response.statusCode() == 404) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    platform + " profile '" + username + "' was not found.");
        }
        if (response.statusCode() == 429) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    platform + " API rate limit reached. Retry during a later sync.");
        }
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Configured " + platform + " API returned HTTP " + response.statusCode());
        }

        JsonNode root;
        try {
            root = objectMapper.readTree(response.body());
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Configured " + platform + " API did not return valid JSON.", ex);
        }

        JsonNode data = root.has("data") && root.path("data").isObject() ? root.path("data")
                : (root.has("model") && root.path("model").isObject() ? root.path("model") : root);

        Integer easy = firstNullableInt(data, "easySolved", "easy", "Easy");
        Integer medium = firstNullableInt(data, "mediumSolved", "medium", "Medium");
        Integer hard = firstNullableInt(data, "hardSolved", "hard", "Hard");
        Integer school = firstNullableInt(data, "school", "School");
        Integer basic = firstNullableInt(data, "basic", "Basic");
        if (easy != null) {
            easy += (school != null ? school : 0) + (basic != null ? basic : 0);
        } else if (school != null || basic != null) {
            easy = (school != null ? school : 0) + (basic != null ? basic : 0);
        }
        Integer total = firstNullableInt(data, "totalSolved", "totalProblemsSolved", "total_solved", "solved");
        if (total == null && easy != null && medium != null && hard != null) {
            total = easy + medium + hard;
        }

        BigDecimal rating = firstDecimal(data, "contestRating", "rating");
        Integer rank = firstNullableInt(data, "globalRank", "rank", "instituteRank");
        Integer score = firstNullableInt(data, "score", "codingScore", "totalScore", "points");
        Integer badges = data.path("badges").isArray()
                ? Integer.valueOf(data.path("badges").size())
                : firstNullableInt(data, "badgesCount", "badges_count");
        Integer activeDays = firstNullableInt(data, "activeDays", "activeCodingDays");
        if (easy == null && medium == null && hard == null && total == null
                && rating == null && rank == null && score == null && badges == null && activeDays == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    platform + " API response contained no supported statistics.");
        }

        String summary = (total != null ? total + " solved" : "Statistics updated")
                + (score != null ? " · score " + score : "")
                + (badges != null ? " · " + badges + " badges" : "")
                + (activeDays != null ? " · " + activeDays + " active days" : "");

        return new ExternalPlatformStats(
                easy,
                medium,
                hard,
                total,
                rating,
                rank,
                score,
                badges,
                activeDays,
                summary
        );
    }

    private Integer firstNullableInt(JsonNode node, String... keys) {
        for (String key : keys) {
            JsonNode v = node.path(key);
            if (v.canConvertToInt()) {
                return Math.max(0, v.asInt());
            }
        }
        return null;
    }

    private BigDecimal firstDecimal(JsonNode node, String... keys) {
        for (String key : keys) {
            JsonNode v = node.path(key);
            if (v.isNumber()) {
                return v.decimalValue();
            }
        }
        return null;
    }
}
