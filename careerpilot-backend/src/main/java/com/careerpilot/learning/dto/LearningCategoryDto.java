package com.careerpilot.learning.dto;

import java.util.List;

public record LearningCategoryDto(
        Long id,
        String name,
        String slug,
        String description,
        String iconName,
        List<LearningTopicDto> topics
) {
}
