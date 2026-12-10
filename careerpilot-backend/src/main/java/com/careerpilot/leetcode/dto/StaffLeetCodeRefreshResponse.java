package com.careerpilot.leetcode.dto;

import java.util.List;

public record StaffLeetCodeRefreshResponse(
        LeetCodeProgressSnapshotDto snapshot,
        List<LeetCodeSubmissionActivityDto> recentActivity) {
}
