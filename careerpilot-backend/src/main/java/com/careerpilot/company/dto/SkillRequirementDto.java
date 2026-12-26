package com.careerpilot.company.dto;

<<<<<<< HEAD
=======
import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.entity.RequirementSourceType;
>>>>>>> divya/main
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

<<<<<<< HEAD
=======
import java.time.Instant;

>>>>>>> divya/main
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
<<<<<<< HEAD
=======
    private RequirementSourceType sourceType;
    private String sourceReference;
    private RequirementReviewStatus reviewStatus;
    private String reviewedByName;
    private Instant reviewedAt;
>>>>>>> divya/main
}
