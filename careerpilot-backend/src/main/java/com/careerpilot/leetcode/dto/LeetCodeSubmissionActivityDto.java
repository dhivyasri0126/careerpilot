package com.careerpilot.leetcode.dto;

import java.time.Instant;

public record LeetCodeSubmissionActivityDto(
        String submissionId,
        String title,
        String titleSlug,
        String difficulty,
        String status,
        String language,
        Instant submittedAt) {
}
