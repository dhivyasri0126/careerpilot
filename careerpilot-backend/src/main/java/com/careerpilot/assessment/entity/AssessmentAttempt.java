package com.careerpilot.assessment.entity;

import com.careerpilot.auth.entity.User;
import com.careerpilot.student.entity.Student;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(
        name = "assessment_attempts",
        uniqueConstraints = @UniqueConstraint(name = "uq_attempt_assessment_student", columnNames = {"assessment_id", "student_id"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssessmentAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assessment_id", nullable = false)
    private Assessment assessment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Builder.Default
    @Column(nullable = false, length = 30)
    private String status = "NOT_STARTED";

    @Builder.Default
    @Column(name = "proctoring_consent_given", nullable = false)
    private boolean proctoringConsentGiven = false;

    @Column(name = "proctoring_consent_at")
    private Instant proctoringConsentAt;

    @Builder.Default
    @Column(name = "screen_share_consented", nullable = false)
    private boolean screenShareConsented = false;

    @Builder.Default
    @Column(name = "screen_share_active", nullable = false)
    private boolean screenShareActive = false;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Builder.Default
    @Column(name = "tab_switch_count", nullable = false)
    private Integer tabSwitchCount = 0;

    @Builder.Default
    @Column(name = "suspicious_events_count", nullable = false)
    private Integer suspiciousEventsCount = 0;

    @Builder.Default
    @Column(name = "auto_score", precision = 7, scale = 2)
    private BigDecimal autoScore = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "staff_score", precision = 7, scale = 2)
    private BigDecimal staffScore = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "total_score", precision = 7, scale = 2)
    private BigDecimal totalScore = BigDecimal.ZERO;

    @Column(name = "overall_feedback", columnDefinition = "TEXT")
    private String overallFeedback;

    @Column(name = "private_staff_notes", columnDefinition = "TEXT")
    private String privateStaffNotes;

    @Column(name = "score_approach", precision = 5, scale = 2)
    private BigDecimal scoreApproach;

    @Column(name = "score_correctness", precision = 5, scale = 2)
    private BigDecimal scoreCorrectness;

    @Column(name = "score_efficiency", precision = 5, scale = 2)
    private BigDecimal scoreEfficiency;

    @Column(name = "score_communication", precision = 5, scale = 2)
    private BigDecimal scoreCommunication;

    @Column(name = "time_complexity", length = 100)
    private String timeComplexity;

    @Column(name = "space_complexity", length = 100)
    private String spaceComplexity;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evaluated_by_user_id")
    private User evaluatedBy;

    @Column(name = "evaluated_at")
    private Instant evaluatedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
