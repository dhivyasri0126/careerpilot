package com.careerpilot.leetcode.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateSubmissionRequest {

<<<<<<< HEAD
    @NotBlank(message = "Submission URL is required")
    @Pattern(
            regexp = "^https://.*$",
            message = "Submission URL must be a valid HTTPS URL (e.g. your LeetCode submission link or solution URL)"
    )
    private String submissionUrl;

=======
    private String submissionUrl;

    private String solutionText;

>>>>>>> divya/main
    private String notesOrEvidence;
}
