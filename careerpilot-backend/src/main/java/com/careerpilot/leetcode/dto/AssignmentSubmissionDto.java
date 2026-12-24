package com.careerpilot.leetcode.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentSubmissionDto {
    private Long id;
    private Long studentAssignmentId;
    private Long assignmentId;
    private String assignmentTitle;
    private String platform;
    private String difficulty;
    private String topic;
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String submissionUrl;
    private String solutionText;
    private String notesOrEvidence;
    private Instant completedAt;
    private String reviewStatus; // PENDING, APPROVED, NEEDS_CORRECTION
    private String reviewFeedback;
    private String reviewedByName;
    private Instant reviewedAt;
    private Instant createdAt;
}
