package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodePublicProfileStats;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

<<<<<<< HEAD
import java.time.Instant;
import java.util.Map;

=======
>>>>>>> divya/main
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class LeetCodePublicProfileClientTest {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final LeetCodePublicProfileClient client = new LeetCodePublicProfileClient();

    @Test
    void parseResponse_mapsPublicCountsAndContestRating() throws Exception {
        var response = objectMapper.readTree("""
                {
                  "data": {
                    "matchedUser": {
                      "username": "janedoe",
                      "submitStats": {
                        "acSubmissionNum": [
                          {"difficulty": "All", "count": 23},
                          {"difficulty": "Easy", "count": 12},
                          {"difficulty": "Medium", "count": 8},
                          {"difficulty": "Hard", "count": 3}
<<<<<<< HEAD
                        ],
                        "totalSubmissionNum": [
                          {"difficulty": "All", "submissions": 100}
=======
>>>>>>> divya/main
                        ]
                      }
                    },
                    "userContestRanking": {"rating": 1542.75}
                  }
                }
                """);

        LeetCodePublicProfileStats stats = client.parseResponse(response, "JaneDoe");

        assertEquals("janedoe", stats.username());
        assertEquals(12, stats.easySolved());
        assertEquals(8, stats.mediumSolved());
        assertEquals(3, stats.hardSolved());
        assertEquals(23, stats.totalSolved());
<<<<<<< HEAD
        assertEquals(100, stats.totalSubmissions());
=======
>>>>>>> divya/main
        assertEquals("1542.75", stats.contestRating().toPlainString());
    }

    @Test
<<<<<<< HEAD
    void parseRecentSubmissions_deduplicatesIdsAndMapsDifficulty() throws Exception {
        var response = objectMapper.readTree("""
                {
                  "data": {
                    "recentSubmissionList": [
                      {
                        "id": "9001",
                        "title": "Two Sum",
                        "titleSlug": "two-sum",
                        "timestamp": "1735689600",
                        "statusDisplay": "Accepted",
                        "lang": "java"
                      },
                      {
                        "id": "9001",
                        "title": "Two Sum",
                        "titleSlug": "two-sum",
                        "timestamp": "1735689600",
                        "statusDisplay": "Accepted",
                        "lang": "java"
                      },
                      {
                        "id": "9002",
                        "title": "Add Two Numbers",
                        "titleSlug": "add-two-numbers",
                        "timestamp": "1735689700",
                        "statusDisplay": "Wrong Answer",
                        "lang": "java"
                      }
                    ]
                  }
                }
                """);

        var submissions = client.parseRecentSubmissions(
                response,
                Map.of("two-sum", "EASY", "add-two-numbers", "MEDIUM"));

        assertEquals(2, submissions.size());
        assertEquals("9001", submissions.get(0).submissionId());
        assertEquals("EASY", submissions.get(0).difficulty());
        assertEquals("Wrong Answer", submissions.get(1).status());
        assertEquals(Instant.ofEpochSecond(1735689700), submissions.get(1).submittedAt());
    }

    @Test
=======
>>>>>>> divya/main
    void parseResponse_rejectsUnavailableProfile() throws Exception {
        var response = objectMapper.readTree("""
                {"data": {"matchedUser": null, "userContestRanking": null}}
                """);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> client.parseResponse(response, "missing"));

        assertEquals(404, exception.getStatusCode().value());
    }

    @Test
    void parseResponse_rejectsInconsistentCounts() throws Exception {
        var response = objectMapper.readTree("""
                {
                  "data": {
                    "matchedUser": {
                      "username": "janedoe",
                      "submitStats": {
                        "acSubmissionNum": [
                          {"difficulty": "All", "count": 24},
                          {"difficulty": "Easy", "count": 12},
                          {"difficulty": "Medium", "count": 8},
                          {"difficulty": "Hard", "count": 3}
                        ]
                      }
                    },
                    "userContestRanking": null
                  }
                }
                """);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> client.parseResponse(response, "janedoe"));

        assertEquals(502, exception.getStatusCode().value());
    }
}
