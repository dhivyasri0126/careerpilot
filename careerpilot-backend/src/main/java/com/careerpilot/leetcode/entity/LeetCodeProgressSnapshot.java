package com.careerpilot.leetcode.entity;

import com.careerpilot.auth.entity.User;
import com.careerpilot.student.entity.Student;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "leetcode_progress_snapshots")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeetCodeProgressSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Builder.Default
    @Column(name = "easy_solved", nullable = false)
    private Integer easySolved = 0;

    @Builder.Default
    @Column(name = "medium_solved", nullable = false)
    private Integer mediumSolved = 0;

    @Builder.Default
    @Column(name = "hard_solved", nullable = false)
    private Integer hardSolved = 0;

    @Builder.Default
    @Column(name = "total_solved", nullable = false)
    private Integer totalSolved = 0;

<<<<<<< HEAD
    @Column(name = "total_submissions")
    private Integer totalSubmissions;

=======
>>>>>>> divya/main
    @Column(name = "contest_rating", precision = 7, scale = 2)
    private BigDecimal contestRating;

    @Builder.Default
    @Column(name = "target_problems", nullable = false)
    private Integer targetProblems = 0;

    @Builder.Default
    @Column(nullable = false, length = 50)
    private String source = "MANUAL"; // MANUAL, AUTOMATED, STUDENT_SUBMITTED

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
