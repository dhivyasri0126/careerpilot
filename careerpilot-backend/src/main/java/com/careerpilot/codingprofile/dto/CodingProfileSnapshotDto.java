package com.careerpilot.codingprofile.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record CodingProfileSnapshotDto(
        Long id,
        Long codingProfileId,
        Long studentId,
        String platform,
        Integer easySolved,
        Integer mediumSolved,
        Integer hardSolved,
        Integer totalSolved,
        BigDecimal contestRating,
        Integer globalRank,
        Integer score,
        Integer badgesCount,
        Integer activeDays,
        String activitySummary,
        String source,
        String recordedByName,
        String notes,
        Instant snapshotDate,
        Integer diffTotal
) {}
