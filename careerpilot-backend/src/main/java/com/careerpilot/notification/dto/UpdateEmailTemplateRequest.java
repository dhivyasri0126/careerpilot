package com.careerpilot.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateEmailTemplateRequest(
        @NotBlank(message = "Template name is required")
        @Size(max = 150)
        String name,
        @NotBlank(message = "Subject template is required")
        @Size(max = 300)
        String subjectTemplate,
        @NotBlank(message = "Body template is required")
        String bodyTemplate,
        String description,
        Boolean enabled
) {}
