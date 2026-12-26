package com.careerpilot.codingprofile.dto;

import jakarta.validation.constraints.NotBlank;

public record VerifyCodingProfileRequest(
        @NotBlank(message = "Status is required")
        String status,
        String staffFeedback
) {}
