package com.careerpilot.resume.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "resume_analyses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "resume_id", nullable = false, unique = true)
    private Resume resume;

    @Column(name = "overall_score", precision = 5, scale = 2)
    private BigDecimal overallScore;

    @Column(name = "skills_detected", columnDefinition = "TEXT")
    private String skillsDetected;

    @Column(name = "missing_critical_skills", columnDefinition = "TEXT")
    private String missingCriticalSkills;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(columnDefinition = "TEXT")
    private String feedback;

<<<<<<< HEAD
=======
    @Column(name = "ats_score", precision = 5, scale = 2)
    private BigDecimal atsScore;

    @Column(name = "section_scores_json", columnDefinition = "TEXT")
    private String sectionScoresJson;

    @Column(name = "education_feedback", columnDefinition = "TEXT")
    private String educationFeedback;

    @Column(name = "experience_feedback", columnDefinition = "TEXT")
    private String experienceFeedback;

    @Column(name = "projects_feedback", columnDefinition = "TEXT")
    private String projectsFeedback;

    @Column(name = "certifications_feedback", columnDefinition = "TEXT")
    private String certificationsFeedback;

    @Column(name = "formatting_feedback", columnDefinition = "TEXT")
    private String formattingFeedback;

    @Column(name = "grammar_suggestions_json", columnDefinition = "TEXT")
    private String grammarSuggestionsJson;

    @Column(name = "ats_feedback", columnDefinition = "TEXT")
    private String atsFeedback;

    @Column(name = "job_description", columnDefinition = "TEXT")
    private String jobDescription;

    @Column(name = "jd_match_score", precision = 5, scale = 2)
    private BigDecimal jdMatchScore;

    @Column(name = "jd_matched_keywords", columnDefinition = "TEXT")
    private String jdMatchedKeywords;

    @Column(name = "jd_missing_keywords", columnDefinition = "TEXT")
    private String jdMissingKeywords;

    @Column(name = "recommendations_json", columnDefinition = "TEXT")
    private String recommendationsJson;

    @Column(name = "word_count")
    private Integer wordCount;

    @Builder.Default
    @Column(name = "analysis_provider", nullable = false, length = 60)
    private String analysisProvider = "RULE_BASED";

    @Column(columnDefinition = "TEXT")
    private String disclaimer;

>>>>>>> divya/main
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
