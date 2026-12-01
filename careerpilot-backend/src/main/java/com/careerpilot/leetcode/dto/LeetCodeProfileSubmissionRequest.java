package com.careerpilot.leetcode.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeetCodeProfileSubmissionRequest {

    @NotBlank(message = "LeetCode profile URL is required")
    @Pattern(
            regexp = "^https://(www\\.)?leetcode\\.com/(u/)?[A-Za-z0-9_\\-\\.]+/?$",
            message = "URL must be a valid HTTPS LeetCode profile URL (e.g. https://leetcode.com/u/username/ or https://leetcode.com/username)"
    )
    private String leetcodeUrl;
}
