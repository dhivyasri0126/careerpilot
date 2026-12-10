package com.careerpilot.leetcode.dto;

import java.math.BigDecimal;

public record LeetCodePublicProfileStats(
        String username,
        int easySolved,
        int mediumSolved,
        int hardSolved,
        int totalSolved,
        int totalSubmissions,
        BigDecimal contestRating) {
}
