package com.careerpilot.learning.dto;

import java.time.Instant;

public record LearningResourceDto(
        Long id,
        Long topicId,
        String topicName,
        String categoryName,
        String title,
        String resourceType,
        String url,
        boolean external,
        String sourceName,
        String description,
        Long createdByUserId,
        Instant createdAt
) {
}
