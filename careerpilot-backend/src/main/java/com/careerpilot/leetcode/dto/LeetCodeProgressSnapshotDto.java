package com.careerpilot.leetcode.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeetCodeProgressSnapshotDto {
    private Long id;
    private Long studentId;
    private String studentName;
    private Integer easySolved;
    private Integer mediumSolved;
    private Integer hardSolved;
    private Integer totalSolved;
<<<<<<< HEAD
    private Integer totalSubmissions;
=======
>>>>>>> divya/main
    private BigDecimal contestRating;
    private Integer targetProblems;
    private String source; // MANUAL, AUTOMATED, STUDENT_SUBMITTED
    private String recordedByName;
    private String notes;
    private Instant snapshotDate;
    private Instant createdAt;

    // Progress compared to previous snapshot
    private Integer diffEasy;
    private Integer diffMedium;
    private Integer diffHard;
    private Integer diffTotal;
}
