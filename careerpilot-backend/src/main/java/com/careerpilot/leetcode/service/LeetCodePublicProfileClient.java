package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodePublicProfileStats;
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
import java.util.Map;

@Component
public class LeetCodePublicProfileClient {

    private static final URI GRAPHQL_URI = URI.create("https://leetcode.com/graphql");
    private static final String PROFILE_QUERY = """
            query publicProfileStats($username: String!) {
              matchedUser(username: $username) {
                username
                submitStats {
                  acSubmissionNum {
                    difficulty
                    count
                  }
                }
              }
              userContestRanking(username: $username) {
                rating
              }
            }
            """;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public LeetCodePublicProfileStats fetch(String username) {
        String requestBody;
        try {
            requestBody = objectMapper.writeValueAsString(Map.of(
                    "query", PROFILE_QUERY,
                    "variables", Map.of("username", username)));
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

        JsonNode responseJson;
        try {
            responseJson = objectMapper.readTree(response.body());
        } catch (JsonProcessingException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "LeetCode returned an unreadable profile response.",
                    exception);
        }

        return parseResponse(responseJson, username);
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
                contestRating);
    }

    public record LeetCodeExtendedStats(
            String username,
            int easySolved,
            int mediumSolved,
            int hardSolved,
            int totalSolved,
            BigDecimal contestRating,
            Integer globalRank,
            Integer badgesCount,
            Integer activeDays,
            String activitySummary
    ) {}

    public LeetCodeExtendedStats fetchExtended(String username) {
        String extendedQuery = """
                query publicProfileExtended($username: String!) {
                  matchedUser(username: $username) {
                    username
                    submitStats {
                      acSubmissionNum {
                        difficulty
                        count
                      }
                    }
                    badges {
                      id
                    }
                    userCalendar {
                      totalActiveDays
                      streak
                    }
                  }
                  userContestRanking(username: $username) {
                    rating
                    globalRanking
                    attendedContestsCount
                  }
                }
                """;
        String requestBody;
        try {
            requestBody = objectMapper.writeValueAsString(Map.of(
                    "query", extendedQuery,
                    "variables", Map.of("username", username)));
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Could not prepare LeetCode extended request", ex);
        }

        HttpRequest request = HttpRequest.newBuilder(GRAPHQL_URI)
                .timeout(Duration.ofSeconds(12))
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .header("Origin", "https://leetcode.com")
                .header("Referer", "https://leetcode.com/")
                .header("User-Agent", "CareerPilot public profile statistics")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                if (!root.path("errors").isArray() || root.path("errors").isEmpty()) {
                    JsonNode user = root.path("data").path("matchedUser");
                    if (user.isObject()) {
                        LeetCodePublicProfileStats base = parseResponse(root, username);
                        JsonNode ranking = root.path("data").path("userContestRanking");
                        Integer globalRank = ranking.path("globalRanking").canConvertToInt()
                                ? ranking.path("globalRanking").asInt()
                                : null;
                        int attended = ranking.path("attendedContestsCount").asInt(0);
                        JsonNode badges = user.path("badges");
                        Integer badgesCount = badges.isArray() ? badges.size() : null;
                        JsonNode calendar = user.path("userCalendar");
                        Integer activeDays = calendar.path("totalActiveDays").canConvertToInt()
                                ? calendar.path("totalActiveDays").asInt()
                                : null;
                        int streak = calendar.path("streak").asInt(0);

                        String summary = base.totalSolved() + " solved"
                                + (attended > 0 ? " · " + attended + " contests" : "")
                                + (activeDays != null ? " · " + activeDays + " active days" : "")
                                + (streak > 0 ? " · " + streak + "-day streak" : "");
                        return new LeetCodeExtendedStats(
                                base.username(), base.easySolved(), base.mediumSolved(), base.hardSolved(),
                                base.totalSolved(), base.contestRating(), globalRank, badgesCount, activeDays, summary);
                    }
                }
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The LeetCode profile request was interrupted. Please try again.", ex);
        } catch (Exception ignored) {
            // Fall back cleanly to base public query below
        }

        LeetCodePublicProfileStats base = fetch(username);
        return new LeetCodeExtendedStats(
                base.username(), base.easySolved(), base.mediumSolved(), base.hardSolved(),
                base.totalSolved(), base.contestRating(), null, null, null, base.totalSolved() + " solved");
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
}
