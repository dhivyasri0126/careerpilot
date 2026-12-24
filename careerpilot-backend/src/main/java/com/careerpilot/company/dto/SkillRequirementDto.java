package com.careerpilot.company.dto;

import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.entity.RequirementSourceType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SkillRequirementDto {
    private Long id;
    private String skillName;
    private String requirementType;
    private Integer importance;
    private String source;
    private RequirementSourceType sourceType;
    private String sourceReference;
    private RequirementReviewStatus reviewStatus;
    private String reviewedByName;
    private Instant reviewedAt;
}
