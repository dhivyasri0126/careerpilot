package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodePublicProfileStats;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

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
        assertEquals("1542.75", stats.contestRating().toPlainString());
    }

    @Test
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
