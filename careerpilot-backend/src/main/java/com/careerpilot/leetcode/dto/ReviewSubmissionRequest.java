package com.careerpilot.leetcode.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewSubmissionRequest {

    @NotBlank(message = "Review status is required (APPROVED or NEEDS_CORRECTION)")
    private String reviewStatus;

    private String reviewFeedback;
}
