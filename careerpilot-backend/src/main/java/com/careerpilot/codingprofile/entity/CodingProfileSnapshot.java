package com.careerpilot.codingprofile.entity;

import com.careerpilot.auth.entity.User;
import com.careerpilot.student.entity.Student;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "coding_profile_snapshots")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodingProfileSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "coding_profile_id", nullable = false)
    private StudentCodingProfile codingProfile;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(nullable = false, length = 40)
    private String platform;

    @Column(name = "easy_solved")
    private Integer easySolved;

    @Column(name = "medium_solved")
    private Integer mediumSolved;

    @Column(name = "hard_solved")
    private Integer hardSolved;

    @Column(name = "total_solved")
    private Integer totalSolved;

    @Column(name = "contest_rating", precision = 8, scale = 2)
    private BigDecimal contestRating;

    @Column(name = "global_rank")
    private Integer globalRank;

    private Integer score;

    @Column(name = "badges_count")
    private Integer badgesCount;

    @Column(name = "active_days")
    private Integer activeDays;

    @Column(name = "activity_summary", columnDefinition = "TEXT")
    private String activitySummary;

    @Column(name = "extra_metadata_json", columnDefinition = "TEXT")
    private String extraMetadataJson;

    @Builder.Default
    @Column(nullable = false, length = 40)
    private String source = "MANUAL";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recorded_by_user_id")
    private User recordedBy;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Builder.Default
    @Column(name = "snapshot_date", nullable = false)
    private Instant snapshotDate = Instant.now();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
