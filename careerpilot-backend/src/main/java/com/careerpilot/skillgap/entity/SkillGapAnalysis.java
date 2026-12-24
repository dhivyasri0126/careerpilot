package com.careerpilot.skillgap.entity;

import com.careerpilot.company.entity.CompanyRole;
import com.careerpilot.resume.entity.Resume;
import com.careerpilot.student.entity.Student;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "skill_gap_analyses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SkillGapAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    private Resume resume;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_role_id")
    private CompanyRole companyRole;

    @Column(name = "company_name", nullable = false)
    private String companyName;

    @Column(name = "role_name", nullable = false)
    private String roleName;

    @Column(name = "resume_filename", nullable = false)
    private String resumeFilename;

    @Builder.Default
    @Column(name = "analysis_method", nullable = false, length = 30)
    private String analysisMethod = "RULE_BASED";

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "analysis", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<SkillGapItem> items = new ArrayList<>();
}
