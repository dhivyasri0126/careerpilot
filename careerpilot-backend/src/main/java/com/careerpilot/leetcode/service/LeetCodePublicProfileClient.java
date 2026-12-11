package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodePublicProfileStats;
import com.careerpilot.leetcode.dto.LeetCodeSubmissionActivityDto;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.DateTimeException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Component
public class LeetCodePublicProfileClient {

    private static final URI GRAPHQL_URI = URI.create("https://leetcode.com/graphql");
    private static final int RECENT_SUBMISSION_LIMIT = 20;
    private static final String PROFILE_QUERY = """
            query publicProfileStats($username: String!) {
              matchedUser(username: $username) {
                username
                submitStats {
                  acSubmissionNum {
                    difficulty
                    count
                  }
                  totalSubmissionNum {
                    difficulty
                    submissions
                  }
                }
              }
              userContestRanking(username: $username) {
                rating
              }
            }
            """;
    private static final String RECENT_SUBMISSIONS_QUERY = """
            query publicRecentSubmissions($username: String!, $limit: Int!) {
              recentSubmissionList(username: $username, limit: $limit) {
                id
                title
                titleSlug
                timestamp
                statusDisplay
                lang
              }
            }
            """;
    private static final Pattern SAFE_TITLE_SLUG = Pattern.compile("[a-z0-9-]+");

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public LeetCodePublicProfileStats fetch(String username) {
        JsonNode response = executeQuery(PROFILE_QUERY, Map.of("username", username));
        return parseResponse(response, username);
    }

    public List<LeetCodeSubmissionActivityDto> fetchRecentSubmissions(String username) {
        JsonNode response = executeQuery(
                RECENT_SUBMISSIONS_QUERY,
                Map.of("username", username, "limit", RECENT_SUBMISSION_LIMIT));
        List<RecentSubmission> submissions = parseRecentSubmissions(response);
        Map<String, String> difficultyBySlug = fetchDifficulties(submissions);

        return submissions.stream()
                .map(submission -> new LeetCodeSubmissionActivityDto(
                        submission.id(),
                        submission.title(),
                        submission.titleSlug(),
                        difficultyBySlug.getOrDefault(submission.titleSlug(), "UNKNOWN"),
                        submission.status(),
                        submission.language(),
                        submission.submittedAt()))
                .toList();
    }

    private JsonNode executeQuery(String query, Map<String, ?> variables) {
        String requestBody;
        try {
            requestBody = objectMapper.writeValueAsString(Map.of(
                    "query", query,
                    "variables", variables));
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not prepare the LeetCode profile request", exception);
        }

        HttpRequest request = HttpRequest.newBuilder(GRAPHQL_URI)
                .timeout(Duration.ofSeconds(10))
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .header("Origin", "https://leetcode.com")
                .header("Referer", "https://leetcode.com/")
                .header("User-Agent", "CareerPilot public profile statistics")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        HttpResponse<String> response;
        try {
            response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "The LeetCode profile request was interrupted. Please try again.",
                    exception);
        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "LeetCode could not be reached. Please try again later.",
                    exception);
        }

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "LeetCode is temporarily unavailable. Please try again later.");
        }

        try {
            return objectMapper.readTree(response.body());
        } catch (JsonProcessingException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "LeetCode returned an unreadable profile response.",
                    exception);
        }
    }

    LeetCodePublicProfileStats parseResponse(JsonNode response, String requestedUsername) {
        if (response == null || response.path("errors").isArray() && !response.path("errors").isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "LeetCode could not provide profile statistics. Please try again later.");
        }

        JsonNode user = response.path("data").path("matchedUser");
        if (!user.isObject()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "This LeetCode profile is unavailable or does not expose public statistics.");
        }

        String returnedUsername = user.path("username").asText("");
        if (!requestedUsername.equalsIgnoreCase(returnedUsername)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "LeetCode returned statistics for a different profile.");
        }

        JsonNode submissions = user.path("submitStats").path("acSubmissionNum");
        int easy = findCount(submissions, "Easy");
        int medium = findCount(submissions, "Medium");
        int hard = findCount(submissions, "Hard");
        int total = findCount(submissions, "All");

        if (total != easy + medium + hard) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "LeetCode returned inconsistent solved-problem counts.");
        }

        int totalSubmissions = findSubmissionCount(
                user.path("submitStats").path("totalSubmissionNum"),
                "All");
        JsonNode ranking = response.path("data").path("userContestRanking");
        BigDecimal contestRating = ranking.path("rating").isNumber()
                ? ranking.path("rating").decimalValue()
                : null;

        return new LeetCodePublicProfileStats(
                returnedUsername,
                easy,
                medium,
                hard,
                total,
                totalSubmissions,
                contestRating);
    }

    List<LeetCodeSubmissionActivityDto> parseRecentSubmissions(
            JsonNode response,
            Map<String, String> difficultyBySlug) {
        List<RecentSubmission> submissions = parseRecentSubmissions(response);
        return submissions.stream()
                .map(submission -> new LeetCodeSubmissionActivityDto(
                        submission.id(),
                        submission.title(),
                        submission.titleSlug(),
                        difficultyBySlug.getOrDefault(submission.titleSlug(), "UNKNOWN"),
                        submission.status(),
                        submission.language(),
                        submission.submittedAt()))
                .toList();
    }

    private List<RecentSubmission> parseRecentSubmissions(JsonNode response) {
        if (response == null || response.path("errors").isArray() && !response.path("errors").isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "LeetCode could not provide recent submission activity. Please try again later.");
        }

        JsonNode recentSubmissions = response.path("data").path("recentSubmissionList");
        if (!recentSubmissions.isArray()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "LeetCode returned an invalid recent-submission list.");
        }

        Map<String, RecentSubmission> uniqueSubmissions = new LinkedHashMap<>();
        for (JsonNode node : recentSubmissions) {
            String id = node.path("id").asText("");
            String title = node.path("title").asText("");
            String titleSlug = node.path("titleSlug").asText("");
            String status = node.path("statusDisplay").asText("");
            String language = node.path("lang").asText("");
            long timestamp = node.path("timestamp").asLong(-1L);

            if (id.isBlank() || title.isBlank() || titleSlug.isBlank() || status.isBlank() || timestamp < 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "LeetCode returned incomplete recent-submission activity.");
            }

            Instant submittedAt;
            try {
                submittedAt = Instant.ofEpochSecond(timestamp);
            } catch (DateTimeException exception) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "LeetCode returned an invalid submission timestamp.",
                        exception);
            }
            if (submittedAt.isAfter(Instant.now().plusSeconds(300))) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "LeetCode returned an invalid submission timestamp.");
            }

            uniqueSubmissions.putIfAbsent(
                    id,
                    new RecentSubmission(id, title, titleSlug, status, language, submittedAt));
        }

        return new ArrayList<>(uniqueSubmissions.values());
    }

    private Map<String, String> fetchDifficulties(List<RecentSubmission> submissions) {
        List<String> slugs = submissions.stream()
                .map(RecentSubmission::titleSlug)
                .filter(slug -> SAFE_TITLE_SLUG.matcher(slug).matches())
                .distinct()
                .toList();
        if (slugs.isEmpty()) {
            return Map.of();
        }

        String query = "query recentProblemDifficulties { "
                + java.util.stream.IntStream.range(0, slugs.size())
                .mapToObj(index -> "problem" + index + ": question(titleSlug: \"" + slugs.get(index)
                        + "\") { difficulty }")
                .collect(Collectors.joining(" "))
                + " }";
        JsonNode response = executeQuery(query, Map.of());
        if (response.path("errors").isArray() && !response.path("errors").isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "LeetCode could not provide problem difficulty details. Please try again later.");
        }

        Map<String, String> difficultyBySlug = new LinkedHashMap<>();
        JsonNode data = response.path("data");
        for (int index = 0; index < slugs.size(); index++) {
            String difficulty = data.path("problem" + index).path("difficulty").asText("");
            if (!difficulty.isBlank()) {
                difficultyBySlug.put(slugs.get(index), difficulty.toUpperCase());
            }
        }
        return difficultyBySlug;
    }

    private int findCount(JsonNode submissions, String difficulty) {
        if (!submissions.isArray()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "This LeetCode profile does not expose public submission statistics.");
        }

        for (JsonNode submission : submissions) {
            if (difficulty.equalsIgnoreCase(submission.path("difficulty").asText())) {
                JsonNode count = submission.path("count");
                if (count.canConvertToInt() && count.asInt() >= 0) {
                    return count.asInt();
                }
                break;
            }
        }

        throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "LeetCode returned incomplete solved-problem statistics.");
    }

    private int findSubmissionCount(JsonNode submissions, String difficulty) {
        if (!submissions.isArray()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "LeetCode returned incomplete total-submission statistics.");
        }

        for (JsonNode submission : submissions) {
            if (difficulty.equalsIgnoreCase(submission.path("difficulty").asText())) {
                JsonNode count = submission.path("submissions");
                if (count.canConvertToInt() && count.asInt() >= 0) {
                    return count.asInt();
                }
                break;
            }
        }

        throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "LeetCode returned incomplete total-submission statistics.");
    }

    private record RecentSubmission(
            String id,
            String title,
            String titleSlug,
            String status,
            String language,
            Instant submittedAt) {
    }
}
