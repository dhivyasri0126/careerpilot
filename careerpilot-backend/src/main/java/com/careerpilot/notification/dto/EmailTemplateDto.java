package com.careerpilot.notification.dto;

import java.time.Instant;

public record EmailTemplateDto(
        Long id,
        String code,
        String name,
        String subjectTemplate,
        String bodyTemplate,
        String description,
        boolean enabled,
        String updatedByName,
        Instant updatedAt
) {}
