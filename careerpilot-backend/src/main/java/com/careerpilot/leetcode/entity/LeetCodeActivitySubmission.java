package com.careerpilot.leetcode.entity;

import com.careerpilot.student.entity.Student;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(
        name = "leetcode_activity_submissions",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_leetcode_activity_student_submission",
                columnNames = {"student_id", "external_submission_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeetCodeActivitySubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "external_submission_id", nullable = false, length = 64)
    private String externalSubmissionId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "title_slug", nullable = false, length = 255)
    private String titleSlug;

    @Column(nullable = false, length = 20)
    private String difficulty;

    @Column(nullable = false, length = 64)
    private String status;

    @Column(length = 50)
    private String language;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt;
}
