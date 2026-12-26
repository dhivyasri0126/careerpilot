package com.careerpilot.codingprofile.dto;

import jakarta.validation.constraints.Min;
import java.math.BigDecimal;

public record RecordCodingSnapshotRequest(
        @Min(0) Integer easySolved,
        @Min(0) Integer mediumSolved,
        @Min(0) Integer hardSolved,
        @Min(0) Integer totalSolved,
        BigDecimal contestRating,
        Integer globalRank,
        Integer score,
        Integer badgesCount,
        Integer activeDays,
        String activitySummary,
        String notes
) {}
