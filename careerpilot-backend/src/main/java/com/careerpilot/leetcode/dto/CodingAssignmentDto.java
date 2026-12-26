package com.careerpilot.leetcode.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodingAssignmentDto {
    private Long id;
    private String title;
    private String description;
    private String problemUrl;
<<<<<<< HEAD
=======
    private String platform;
    private String assignmentType;
    private String expectedOutcomes;
>>>>>>> divya/main
    private String difficulty;
    private String topic;
    private String targetBatch;
    private Instant dueDate;
    private Integer requiredProblemsCount;
    private String notes;
    private Long createdByUserId;
    private String createdByName;
    private Instant createdAt;
    private Instant updatedAt;

    private long assignedCount;
    private long completedCount;
    private long pendingReviewCount;
<<<<<<< HEAD
=======
    private long overdueCount;
>>>>>>> divya/main
}
