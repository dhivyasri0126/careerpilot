package com.careerpilot.codingprofile.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LinkCodingProfileRequest(
        @NotBlank(message = "Platform is required")
        String platform,
        @NotBlank(message = "Profile URL is required")
        @Size(max = 500)
        String profileUrl
) {}
