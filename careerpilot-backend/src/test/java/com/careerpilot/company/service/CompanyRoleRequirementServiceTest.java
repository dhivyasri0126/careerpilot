package com.careerpilot.company.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.company.dto.CompanyRoleRequirementRequest;
import com.careerpilot.company.dto.ReviewRequirementRequest;
import com.careerpilot.company.entity.CompanyRoleSkillRequirement;
import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.entity.RequirementSourceType;
import com.careerpilot.company.repository.CompanyRepository;
import com.careerpilot.company.repository.CompanyRoleRepository;
import com.careerpilot.company.repository.CompanyRoleSkillRequirementRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CompanyRoleRequirementServiceTest {

    @Mock
    private CompanyRepository companyRepository;

    @Mock
    private CompanyRoleRepository companyRoleRepository;

    @Mock
    private CompanyRoleSkillRequirementRepository requirementRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CompanyRoleRequirementService service;

    @Test
    void editingAnApprovedRequirementResetsItsReviewState() {
        User reviewer = User.builder().id(1L).name("Reviewer").build();
        CompanyRoleSkillRequirement requirement = CompanyRoleSkillRequirement.builder()
                .id(7L)
                .skillName("Java")
                .requirementType("REQUIRED")
                .importance(3)
                .sourceType(RequirementSourceType.OFFICIAL)
                .sourceReference("https://example.com/role")
                .reviewStatus(RequirementReviewStatus.APPROVED)
                .reviewedBy(reviewer)
                .reviewedByName(reviewer.getName())
                .reviewedAt(Instant.now())
                .build();
        CompanyRoleRequirementRequest request = CompanyRoleRequirementRequest.builder()
                .skillName("Java and Spring")
                .requirementType("REQUIRED")
                .importance(4)
                .sourceType("OFFICIAL")
                .source("Careers page")
                .sourceReference("https://example.com/role")
                .build();
        when(requirementRepository.findById(7L)).thenReturn(Optional.of(requirement));
        when(requirementRepository.save(any(CompanyRoleSkillRequirement.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.updateRequirement(7L, request);

        assertEquals(RequirementReviewStatus.PENDING, result.getReviewStatus());
        assertEquals("Java and Spring", requirement.getSkillName());
        assertNull(requirement.getReviewedBy());
        assertNull(requirement.getReviewedByName());
        assertNull(requirement.getReviewedAt());
        verify(requirementRepository).save(requirement);
    }

    @Test
    void approvalRequiresASourceReference() {
        CompanyRoleSkillRequirement requirement = CompanyRoleSkillRequirement.builder()
                .id(8L)
                .skillName("Java")
                .sourceType(RequirementSourceType.OFFICIAL)
                .reviewStatus(RequirementReviewStatus.PENDING)
                .build();
        ReviewRequirementRequest request = ReviewRequirementRequest.builder()
                .action(ReviewRequirementRequest.ReviewAction.APPROVE)
                .build();
        when(requirementRepository.findById(8L)).thenReturn(Optional.of(requirement));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.reviewRequirement(8L, request, "admin@example.com"));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
    }
}
