package com.careerpilot.skillgap.entity;

import com.careerpilot.company.entity.CompanyRoleSkillRequirement;
import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.entity.RequirementSourceType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(name = "skill_gap_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SkillGapItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "analysis_id", nullable = false)
    private SkillGapAnalysis analysis;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requirement_id")
    private CompanyRoleSkillRequirement requirement;

    @Column(name = "skill_name", nullable = false, length = 100)
    private String skillName;

    @Column(name = "requirement_type", nullable = false, length = 50)
    private String requirementType;

    @Column(nullable = false)
    private Integer importance;

    @Enumerated(EnumType.STRING)
    @Column(name = "source_type", nullable = false, length = 30)
    private RequirementSourceType sourceType;

    @Column(length = 100)
    private String source;

    @Column(name = "source_reference", columnDefinition = "TEXT")
    private String sourceReference;

    @Enumerated(EnumType.STRING)
    @Column(name = "review_status", nullable = false, length = 20)
    private RequirementReviewStatus reviewStatus;

    @Column(name = "reviewed_by_name")
    private String reviewedByName;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private SkillGapClassification classification;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String explanation;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
