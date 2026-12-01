package com.careerpilot.leetcode.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProgressSnapshotRequest {

    @NotNull(message = "Easy solved count is required")
    @Min(value = 0, message = "Count cannot be negative")
    private Integer easySolved;

    @NotNull(message = "Medium solved count is required")
    @Min(value = 0, message = "Count cannot be negative")
    private Integer mediumSolved;

    @NotNull(message = "Hard solved count is required")
    @Min(value = 0, message = "Count cannot be negative")
    private Integer hardSolved;

    private BigDecimal contestRating;

    @Min(value = 0, message = "Target cannot be negative")
    private Integer targetProblems;

    private String notes;
}
