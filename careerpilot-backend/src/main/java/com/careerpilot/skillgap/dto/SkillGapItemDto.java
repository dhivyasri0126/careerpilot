package com.careerpilot.skillgap.dto;

import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.entity.RequirementSourceType;
import com.careerpilot.skillgap.entity.SkillGapClassification;

import java.time.Instant;

public record SkillGapItemDto(
        Long id,
        String skillName,
        String requirementType,
        Integer importance,
        RequirementSourceType sourceType,
        String source,
        String sourceReference,
        RequirementReviewStatus reviewStatus,
        String reviewedByName,
        Instant reviewedAt,
        SkillGapClassification classification,
        String explanation) {
}
