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
public class StudentAssignmentDto {
    private Long id; // student_assignment_id
    private Long assignmentId;
    private String title;
    private String description;
    private String problemUrl;
<<<<<<< HEAD
=======
    private String platform;
    private String assignmentType;
    private String expectedOutcomes;
>>>>>>> divya/main
    private String difficulty;
    private String topic;
    private Instant dueDate;
    private Integer requiredProblemsCount;
    private String notes;
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String status; // ASSIGNED, IN_PROGRESS, SUBMITTED, APPROVED, NEEDS_CORRECTION, OVERDUE
    private Instant assignedAt;
    private Instant updatedAt;

    // Latest Submission Info if available
    private Long latestSubmissionId;
    private String latestSubmissionUrl;
<<<<<<< HEAD
=======
    private String latestSolutionText;
>>>>>>> divya/main
    private String latestNotesOrEvidence;
    private String latestReviewStatus;
    private String latestReviewFeedback;
    private Instant latestCompletedAt;
}
