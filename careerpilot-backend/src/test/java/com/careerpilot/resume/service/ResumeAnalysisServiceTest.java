package com.careerpilot.resume.service;

import com.careerpilot.company.repository.CompanyRoleSkillRequirementRepository;
import com.careerpilot.resume.entity.Resume;
import com.careerpilot.resume.entity.ResumeAnalysis;
import com.careerpilot.resume.repository.ResumeAnalysisRepository;
import com.careerpilot.resume.repository.ResumeRepository;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ResumeAnalysisServiceTest {

    @Mock private ResumeRepository resumeRepository;
    @Mock private ResumeAnalysisRepository analysisRepository;
    @Mock private StudentRepository studentRepository;
    @Mock private CompanyRoleSkillRequirementRepository requirementRepository;
    @Mock private StaffService staffService;

    @Test
    void evaluatesResumeWithSkillsAtsEstimateAndJdMatch() {
        ResumeAnalysisService service = new ResumeAnalysisService(
                resumeRepository, analysisRepository, studentRepository, requirementRepository, staffService);

        Resume resume = Resume.builder().id(1L).originalFilename("asha.pdf").versionNumber(1).build();
        when(analysisRepository.findByResumeId(1L)).thenReturn(Optional.empty());
        when(analysisRepository.save(any(ResumeAnalysis.class))).thenAnswer(inv -> inv.getArgument(0));
        when(resumeRepository.save(any(Resume.class))).thenAnswer(inv -> inv.getArgument(0));

        String resumeText = """
                Asha Rao
                asha@example.com | +91 9876543210 | linkedin.com/in/asha | github.com/asharao
                Education
                B.Tech Computer Science, 2026, CGPA 8.9
                Skills
                Java, Spring Boot, PostgreSQL, React, Docker, SQL, Git, Data Structures, Algorithms
                Experience
                Software Engineering Intern
                - Built REST API services and reduced latency by 35% for 10k users
                - Automated CI/CD deployment pipelines and improved test coverage by 25%
                Projects
                CareerPilot Platform
                - Developed full-stack Spring Boot and React app with PostgreSQL
                - Implemented JWT auth and deployed live demo
                Certifications
                AWS Certified Cloud Practitioner
                """;

        ResumeAnalysis result = service.evaluateAndSave(
                resume, resumeText, "Hiring Java, Spring Boot, PostgreSQL, Kubernetes, AWS", List.of("Java", "Kubernetes"));

        assertThat(result.getOverallScore().doubleValue()).isGreaterThan(60.0);
        assertThat(result.getAtsScore().doubleValue()).isGreaterThan(70.0);
        assertThat(result.getSkillsDetected()).contains("Java", "Spring Boot", "PostgreSQL");
        assertThat(result.getJdMatchedKeywords()).contains("Java", "Spring Boot", "PostgreSQL");
        assertThat(result.getJdMissingKeywords()).contains("Kubernetes");
        assertThat(result.getDisclaimer()).contains("not guaranteed employer ATS scores");
        assertThat(result.getAnalysisProvider()).isEqualTo("RULE_BASED");
    }
}
