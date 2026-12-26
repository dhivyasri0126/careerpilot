package com.careerpilot.skillgap.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.company.entity.Company;
import com.careerpilot.company.entity.CompanyRole;
import com.careerpilot.company.entity.CompanyRoleSkillRequirement;
import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.entity.RequirementSourceType;
import com.careerpilot.company.repository.CompanyRoleSkillRequirementRepository;
import com.careerpilot.resume.entity.Resume;
import com.careerpilot.resume.repository.ResumeRepository;
import com.careerpilot.skillgap.entity.SkillGapClassification;
import com.careerpilot.skillgap.entity.SkillGapAnalysis;
import com.careerpilot.skillgap.repository.SkillGapAnalysisRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SkillGapServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private ResumeRepository resumeRepository;

    @Mock
    private CompanyRoleSkillRequirementRepository requirementRepository;

    @Mock
    private SkillGapAnalysisRepository analysisRepository;

    @InjectMocks
    private SkillGapService skillGapService;

    private User user;
    private Student student;
    private CompanyRole role;
    private Resume resume;

    @BeforeEach
    void setUp() {
        user = User.builder().id(1L).name("Student").email("student@example.com").build();
        Company company = Company.builder().id(10L).name("Example Co").status("ACTIVE").build();
        role = CompanyRole.builder().id(20L).company(company).name("Engineer").status("ACTIVE").build();
        student = Student.builder()
                .id(30L)
                .user(user)
                .targetCompany(company)
                .targetCompanyRole(role)
                .build();
        resume = Resume.builder()
                .id(40L)
                .student(student)
                .originalFilename("resume.pdf")
                .extractedTextStatus("COMPLETED")
                .extractedText("Experienced with JAVA, Spring-Boot and JavaScript.")
                .build();

        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(studentRepository.findByUserId(user.getId())).thenReturn(Optional.of(student));
    }

    @Test
    void generateForUserMatchesWholeSkillsAndPreservesRequirementProvenance() {
        CompanyRoleSkillRequirement java = requirement("Java", "https://example.com/roles/engineer");
        CompanyRoleSkillRequirement spring = requirement("Spring Boot", "https://example.com/roles/engineer");
        CompanyRoleSkillRequirement go = requirement("Go", "https://example.com/roles/engineer");
        when(resumeRepository.findLatestReadableByStudentId(student.getId(), PageRequest.of(0, 1)))
                .thenReturn(List.of(resume));
        when(requirementRepository.findByCompanyRoleIdAndReviewStatusOrderById(
                role.getId(), RequirementReviewStatus.APPROVED)).thenReturn(List.of(java, spring, go));
        when(analysisRepository.save(any(SkillGapAnalysis.class))).thenAnswer(invocation -> {
            SkillGapAnalysis analysis = invocation.getArgument(0);
            analysis.setId(50L);
            return analysis;
        });

        var result = skillGapService.generateForUser(user.getEmail());

        assertEquals(50L, result.id());
        assertEquals("RULE_BASED", result.analysisMethod());
        assertEquals(3, result.items().size());
        assertEquals(SkillGapClassification.INFERRED, result.items().get(0).classification());
        assertEquals(SkillGapClassification.INFERRED, result.items().get(1).classification());
        assertEquals(SkillGapClassification.REQUIRES_VERIFICATION, result.items().get(2).classification());
        assertEquals(RequirementSourceType.OFFICIAL, result.items().get(0).sourceType());
        assertEquals(RequirementReviewStatus.APPROVED, result.items().get(0).reviewStatus());
        assertEquals("Reviewer", result.items().get(0).reviewedByName());
        assertEquals(Instant.parse("2026-01-01T00:00:00Z"), result.items().get(0).reviewedAt());
        assertTrue(result.items().get(2).explanation().contains("does not confirm"));

        ArgumentCaptor<SkillGapAnalysis> captor = ArgumentCaptor.forClass(SkillGapAnalysis.class);
        verify(analysisRepository).save(captor.capture());
        assertEquals(student, captor.getValue().getStudent());
        assertEquals(resume, captor.getValue().getResume());
        assertEquals("https://example.com/roles/engineer",
                captor.getValue().getItems().get(0).getSourceReference());
        verify(resumeRepository).findLatestReadableByStudentId(student.getId(), PageRequest.of(0, 1));
    }

    @Test
    void generateForUserDoesNotMatchJavaInsideJavaScript() {
        resume.setExtractedText("Professional JavaScript developer.");
        when(resumeRepository.findLatestReadableByStudentId(student.getId(), PageRequest.of(0, 1)))
                .thenReturn(List.of(resume));
        when(requirementRepository.findByCompanyRoleIdAndReviewStatusOrderById(
                role.getId(), RequirementReviewStatus.APPROVED))
                .thenReturn(List.of(requirement("Java", "https://example.com/roles/engineer")));
        when(analysisRepository.save(any(SkillGapAnalysis.class))).thenAnswer(invocation -> {
            SkillGapAnalysis analysis = invocation.getArgument(0);
            analysis.setId(51L);
            return analysis;
        });

        var result = skillGapService.generateForUser(user.getEmail());

        assertEquals(SkillGapClassification.REQUIRES_VERIFICATION, result.items().get(0).classification());
    }

    @Test
    void generateForUserRequiresSelectedRoleBeforeReadingResume() {
        student.setTargetCompanyRole(null);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> skillGapService.generateForUser(user.getEmail()));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(resumeRepository, org.mockito.Mockito.never())
                .findLatestReadableByStudentId(any(), any());
        assertFalse(exception.getReason().isBlank());
    }

    private CompanyRoleSkillRequirement requirement(String skillName, String sourceReference) {
        return CompanyRoleSkillRequirement.builder()
                .id((long) skillName.hashCode())
                .companyRole(role)
                .skillName(skillName)
                .requirementType("REQUIRED")
                .importance(3)
                .sourceType(RequirementSourceType.OFFICIAL)
                .source("Careers page")
                .sourceReference(sourceReference)
                .reviewStatus(RequirementReviewStatus.APPROVED)
                .reviewedByName("Reviewer")
                .reviewedAt(Instant.parse("2026-01-01T00:00:00Z"))
                .build();
    }
}
