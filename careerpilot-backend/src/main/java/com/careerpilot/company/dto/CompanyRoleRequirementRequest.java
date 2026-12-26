package com.careerpilot.company.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyRoleRequirementRequest {

    @NotBlank
    @Size(max = 100)
    private String skillName;

    @NotBlank
    @Pattern(regexp = "REQUIRED|PREFERRED")
    private String requirementType;

    @Min(1)
    @Max(5)
    private Integer importance;

    @NotBlank
    @Pattern(regexp = "OFFICIAL|ADMIN_MAINTAINED|EXTERNAL|AI_INFERRED")
    private String sourceType;

    @Size(max = 100)
    private String source;

    @NotBlank
    @Size(max = 2000)
    private String sourceReference;
}
