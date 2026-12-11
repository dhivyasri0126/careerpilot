package com.careerpilot.materials.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateStudyMaterialRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title cannot exceed 255 characters")
    private String title;

    @Size(max = 5000, message = "Description cannot exceed 5000 characters")
    private String description;

    @NotBlank(message = "Category is required")
    @Size(max = 100, message = "Category cannot exceed 100 characters")
    private String category;

    @Pattern(
            regexp = "(?i)NOTES|TUTORIAL|PRACTICE_SET|REFERENCE",
            message = "Choose a supported material type"
    )
    private String materialType;

    @Size(max = 500, message = "Tags cannot exceed 500 characters")
    private String tags;

    private Boolean published;
}
