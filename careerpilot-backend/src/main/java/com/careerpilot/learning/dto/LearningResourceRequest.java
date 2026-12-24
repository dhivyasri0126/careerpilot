package com.careerpilot.learning.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record LearningResourceRequest(
        @NotNull(message = "Choose a topic")
        @Positive(message = "Choose a valid topic")
        Long topicId,

        @NotBlank(message = "Title is required")
        @Size(max = 255, message = "Title must be 255 characters or fewer")
        String title,

        @NotBlank(message = "Resource type is required")
        @Pattern(regexp = "LINK|VIDEO|PDF|NOTE", message = "Choose a valid resource type")
        String resourceType,

        @NotBlank(message = "Source URL is required")
        @Size(max = 1000, message = "URL must be 1000 characters or fewer")
        @Pattern(regexp = "(?i)^https://\\S+$", message = "Use a valid HTTPS source URL")
        String url,

        @NotBlank(message = "Provider is required")
        @Size(max = 100, message = "Provider must be 100 characters or fewer")
        String sourceName,

        @Size(max = 2000, message = "Description must be 2000 characters or fewer")
        String description
) {
}
