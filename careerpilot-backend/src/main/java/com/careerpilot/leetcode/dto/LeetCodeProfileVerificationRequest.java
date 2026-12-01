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
public class LeetCodeProfileVerificationRequest {

    @NotBlank(message = "Status is required (VERIFIED or NEEDS_CORRECTION)")
    private String status;

    private String staffFeedback;
}
