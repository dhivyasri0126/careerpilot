package com.careerpilot.leetcode.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateCodingAssignmentRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

<<<<<<< HEAD
    @NotBlank(message = "Problem URL is required")
    @Pattern(
            regexp = "^https://(www\\.)?leetcode\\.com/problems/[A-Za-z0-9_\\-\\.]+/?.*$",
            message = "Problem URL must be a valid HTTPS LeetCode problem URL (e.g. https://leetcode.com/problems/two-sum/)"
    )
    private String problemUrl;

=======
    private String problemUrl;

    @Builder.Default
    private String platform = "LEETCODE"; // LEETCODE, GEEKSFORGEEKS, HACKERRANK, CUSTOM

    @Builder.Default
    private String assignmentType = "CODING_PROBLEM"; // CODING_PROBLEM, CUSTOM

    private String expectedOutcomes;

>>>>>>> divya/main
    @NotBlank(message = "Difficulty is required (EASY, MEDIUM, HARD)")
    private String difficulty;

    @NotBlank(message = "Topic is required")
    private String topic;

    private String targetBatch;

    private Instant dueDate;

    @Min(value = 1, message = "Required problems count must be at least 1")
    @Builder.Default
    private Integer requiredProblemsCount = 1;

    private String notes;

    // Optional list of specific student IDs to assign to; if empty, assigns to all assigned students (or batch)
    private List<Long> studentIds;
}
