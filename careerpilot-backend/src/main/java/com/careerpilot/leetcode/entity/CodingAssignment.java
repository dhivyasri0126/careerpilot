package com.careerpilot.leetcode.entity;

import com.careerpilot.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "coding_assignments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodingAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

<<<<<<< HEAD
    @Column(name = "problem_url", nullable = false, length = 500)
    private String problemUrl;

=======
    @Column(name = "problem_url", length = 500)
    private String problemUrl;

    @Builder.Default
    @Column(nullable = false, length = 40)
    private String platform = "LEETCODE"; // LEETCODE, GEEKSFORGEEKS, HACKERRANK, CUSTOM

    @Builder.Default
    @Column(name = "assignment_type", nullable = false, length = 40)
    private String assignmentType = "CODING_PROBLEM"; // CODING_PROBLEM, CUSTOM

    @Column(name = "expected_outcomes", columnDefinition = "TEXT")
    private String expectedOutcomes;

>>>>>>> divya/main
    @Column(nullable = false, length = 50)
    private String difficulty; // EASY, MEDIUM, HARD

    @Column(nullable = false, length = 100)
    private String topic; // Arrays, Strings, Dynamic Programming, etc.

    @Column(name = "target_batch", length = 100)
    private String targetBatch;

    @Column(name = "due_date")
    private Instant dueDate;

    @Builder.Default
    @Column(name = "required_problems_count", nullable = false)
    private Integer requiredProblemsCount = 1;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by_user_id", nullable = false)
    private User createdBy;

    @OneToMany(mappedBy = "assignment", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<StudentAssignment> studentAssignments = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
