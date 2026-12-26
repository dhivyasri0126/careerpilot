package com.careerpilot.staff.dto;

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
public class StaffStudentSummaryDto {
    private Long studentId;
    private Long userId;
    private String name;
    private String email;
    private String college;
    private String department;
    private Integer graduationYear;
    private String phone;

    // LeetCode Profile
    private String leetcodeUrl;
    private String leetcodeUsername;
    private String profileStatus; // NOT_SUBMITTED, SUBMITTED, VERIFIED, NEEDS_CORRECTION
    private String profileStaffFeedback;
    private Instant profileSubmittedAt;
    private Instant profileUpdatedAt;

    // Latest Snapshot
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
    private Instant lastSnapshotDate;
    private String lastSnapshotSource;

    // Assignment Tracking
    private long assignedCount;
    private long completedCount;
    private long overdueCount;
    private double assignmentCompletionRate;
    private boolean meetingTarget;
    private boolean needsSupport;
}
