package com.careerpilot.assessment.entity;

import com.careerpilot.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "assessments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Assessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "assessment_type", nullable = false, length = 40)
    private String assessmentType; // ASSESSMENT, MOCK_INTERVIEW

    @Column(name = "round_type", nullable = false, length = 40)
    private String roundType; // TECHNICAL, APTITUDE, CODING, HR

    @Column(columnDefinition = "TEXT")
    private String instructions;

    @Column(name = "evaluation_criteria", columnDefinition = "TEXT")
    private String evaluationCriteria;

    @Builder.Default
    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes = 30;

    @Column(name = "passing_score", precision = 7, scale = 2)
    private BigDecimal passingScore;

    @Builder.Default
    @Column(name = "total_marks", nullable = false, precision = 7, scale = 2)
    private BigDecimal totalMarks = BigDecimal.ZERO;

    @Column(name = "scheduled_start")
    private Instant scheduledStart;

    @Column(name = "scheduled_end")
    private Instant scheduledEnd;

    @Builder.Default
    @Column(name = "proctoring_enabled", nullable = false)
    private boolean proctoringEnabled = true;

    @Builder.Default
    @Column(name = "screen_share_required", nullable = false)
    private boolean screenShareRequired = false;

    @Builder.Default
    @Column(name = "tab_switch_limit", nullable = false)
    private Integer tabSwitchLimit = 3;

    @Builder.Default
    @Column(nullable = false, length = 30)
    private String status = "DRAFT"; // DRAFT, SCHEDULED, LIVE, COMPLETED, ARCHIVED

    @Builder.Default
    @Column(name = "results_published", nullable = false)
    private boolean resultsPublished = false;

    @Column(name = "results_published_at")
    private Instant resultsPublishedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by_user_id", nullable = false)
    private User createdBy;

    @OneToMany(mappedBy = "assessment", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sequenceNo ASC, id ASC")
    @Builder.Default
    private List<AssessmentQuestion> questions = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
