package com.careerpilot.company.entity;

<<<<<<< HEAD
=======
import com.careerpilot.auth.entity.User;
>>>>>>> divya/main
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(name = "company_role_skill_requirements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanyRoleSkillRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_role_id", nullable = false)
    private CompanyRole companyRole;

    @Column(name = "skill_name", nullable = false, length = 100)
    private String skillName;

    @Builder.Default
    @Column(name = "requirement_type", nullable = false, length = 50)
    private String requirementType = "REQUIRED"; // REQUIRED, PREFERRED

    @Builder.Default
    @Column(nullable = false)
    private Integer importance = 1;

<<<<<<< HEAD
=======
    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(name = "source_type", nullable = false, length = 30)
    private RequirementSourceType sourceType = RequirementSourceType.UNSPECIFIED;

    @Column(name = "source_reference", columnDefinition = "TEXT")
    private String sourceReference;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(name = "review_status", nullable = false, length = 20)
    private RequirementReviewStatus reviewStatus = RequirementReviewStatus.PENDING;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by_user_id")
    private User reviewedBy;

    @Column(name = "reviewed_by_name")
    private String reviewedByName;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @Column(length = 100)
>>>>>>> divya/main
    private String source;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
