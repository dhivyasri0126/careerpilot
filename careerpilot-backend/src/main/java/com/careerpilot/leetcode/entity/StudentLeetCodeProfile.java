package com.careerpilot.leetcode.entity;

import com.careerpilot.auth.entity.User;
import com.careerpilot.student.entity.Student;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "student_leetcode_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentLeetCodeProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false, unique = true)
    private Student student;

    @Column(name = "leetcode_url", nullable = false, length = 500)
    private String leetcodeUrl;

    @Column(name = "leetcode_username", length = 100)
    private String leetcodeUsername;

    @Builder.Default
    @Column(nullable = false, length = 50)
    private String status = "SUBMITTED"; // NOT_SUBMITTED, SUBMITTED, VERIFIED, NEEDS_CORRECTION

    @Column(name = "staff_feedback", columnDefinition = "TEXT")
    private String staffFeedback;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verified_by_user_id")
    private User verifiedBy;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
