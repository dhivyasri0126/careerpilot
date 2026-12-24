package com.careerpilot.codingprofile.entity;

import com.careerpilot.auth.entity.User;
import com.careerpilot.student.entity.Student;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(
        name = "student_coding_profiles",
        uniqueConstraints = @UniqueConstraint(name = "uq_student_coding_platform", columnNames = {"student_id", "platform"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentCodingProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(nullable = false, length = 40)
    private String platform; // LEETCODE, GEEKSFORGEEKS, HACKERRANK, GITHUB

    @Column(name = "profile_url", nullable = false, length = 500)
    private String profileUrl;

    @Column(length = 120)
    private String username;

    @Builder.Default
    @Column(nullable = false, length = 40)
    private String status = "SUBMITTED";

    @Column(name = "staff_feedback", columnDefinition = "TEXT")
    private String staffFeedback;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verified_by_user_id")
    private User verifiedBy;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    @Column(name = "last_synced_at")
    private Instant lastSyncedAt;

    @Column(name = "last_sync_attempt_at")
    private Instant lastSyncAttemptAt;

    @Builder.Default
    @Column(name = "last_sync_status", nullable = false, length = 30)
    private String lastSyncStatus = "NEVER";

    @Column(name = "last_sync_error", columnDefinition = "TEXT")
    private String lastSyncError;

    @Column(name = "repos_count")
    private Integer reposCount;

    @Column(name = "followers_count")
    private Integer followersCount;

    @Column(name = "total_stars")
    private Integer totalStars;

    @Column(name = "top_languages", columnDefinition = "TEXT")
    private String topLanguages;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
