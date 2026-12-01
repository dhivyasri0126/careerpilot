package com.careerpilot.learning.dto;

import java.util.List;

public record LearningTopicDto(
        Long id,
        String name,
        String slug,
        String description,
        List<LearningResourceDto> resources
) {
}
