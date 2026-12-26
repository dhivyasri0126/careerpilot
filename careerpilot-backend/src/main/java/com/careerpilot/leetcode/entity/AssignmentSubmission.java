package com.careerpilot.leetcode.entity;

import com.careerpilot.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "assignment_submissions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignmentSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_assignment_id", nullable = false)
    private StudentAssignment studentAssignment;

<<<<<<< HEAD
    @Column(name = "submission_url", nullable = false, length = 500)
    private String submissionUrl;

=======
    @Column(name = "submission_url", length = 500)
    private String submissionUrl;

    @Column(name = "solution_text", columnDefinition = "TEXT")
    private String solutionText;

>>>>>>> divya/main
    @Column(name = "notes_or_evidence", columnDefinition = "TEXT")
    private String notesOrEvidence;

    @Builder.Default
    @Column(name = "completed_at", nullable = false)
    private Instant completedAt = Instant.now();

    @Builder.Default
    @Column(name = "review_status", nullable = false, length = 50)
    private String reviewStatus = "PENDING"; // PENDING, APPROVED, NEEDS_CORRECTION

    @Column(name = "review_feedback", columnDefinition = "TEXT")
    private String reviewFeedback;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by_user_id")
    private User reviewedBy;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
