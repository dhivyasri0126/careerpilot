package com.careerpilot.leetcode.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateCodingAssignmentRequest {
    @NotBlank(message = "Title is required")
    private String title;
    private String description;
    private String problemUrl;
    private String platform;
    private String assignmentType;
    private String expectedOutcomes;
    @NotBlank(message = "Difficulty is required")
    private String difficulty;
    @NotBlank(message = "Topic is required")
    private String topic;
    private String targetBatch;
    private Instant dueDate;
    @Min(1)
    private Integer requiredProblemsCount;
    private String notes;
}
