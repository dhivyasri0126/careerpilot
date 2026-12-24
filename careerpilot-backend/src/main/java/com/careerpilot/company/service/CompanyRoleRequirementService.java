package com.careerpilot.company.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.company.dto.CompanyRoleDto;
import com.careerpilot.company.dto.CompanyRoleRequirementRequest;
import com.careerpilot.company.dto.CreateCompanyRoleRequest;
import com.careerpilot.company.dto.ReviewRequirementRequest;
import com.careerpilot.company.dto.SkillRequirementDto;
import com.careerpilot.company.entity.*;
import com.careerpilot.company.repository.CompanyRepository;
import com.careerpilot.company.repository.CompanyRoleRepository;
import com.careerpilot.company.repository.CompanyRoleSkillRequirementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CompanyRoleRequirementService {

    private final CompanyRepository companyRepository;
    private final CompanyRoleRepository companyRoleRepository;
    private final CompanyRoleSkillRequirementRepository requirementRepository;
    private final UserRepository userRepository;

    @Transactional
    public CompanyRoleDto createRole(Long companyId, CreateCompanyRoleRequest request) {
        var company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Company not found"));
        if (!"ACTIVE".equalsIgnoreCase(company.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Roles can only be added to active companies");
        }

        CompanyRole role = companyRoleRepository.save(CompanyRole.builder()
                .company(company)
                .name(request.getName().trim())
                .description(request.getDescription())
                .status("ACTIVE")
                .build());

        return CompanyRoleDto.builder()
                .id(role.getId())
                .name(role.getName())
                .description(role.getDescription())
                .status(role.getStatus())
                .skillRequirements(List.of())
                .build();
    }

    @Transactional
    public SkillRequirementDto createRequirement(Long roleId, CompanyRoleRequirementRequest request) {
        CompanyRole role = getRole(roleId);
        if (!"ACTIVE".equalsIgnoreCase(role.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Requirements can only be added to active roles");
        }

        CompanyRoleSkillRequirement requirement = CompanyRoleSkillRequirement.builder()
                .companyRole(role)
                .skillName(request.getSkillName().trim())
                .requirementType(request.getRequirementType())
                .importance(request.getImportance() == null ? 1 : request.getImportance())
                .sourceType(RequirementSourceType.valueOf(request.getSourceType()))
                .source(request.getSource() == null ? null : request.getSource().trim())
                .sourceReference(request.getSourceReference().trim())
                .reviewStatus(RequirementReviewStatus.PENDING)
                .build();

        return toDto(requirementRepository.save(requirement));
    }

    @Transactional
    public SkillRequirementDto updateRequirement(Long requirementId, CompanyRoleRequirementRequest request) {
        CompanyRoleSkillRequirement requirement = findRequirement(requirementId);
        requirement.setSkillName(request.getSkillName().trim());
        requirement.setRequirementType(request.getRequirementType());
        requirement.setImportance(request.getImportance() == null ? 1 : request.getImportance());
        requirement.setSourceType(RequirementSourceType.valueOf(request.getSourceType()));
        requirement.setSource(request.getSource() == null ? null : request.getSource().trim());
        requirement.setSourceReference(request.getSourceReference().trim());
        requirement.setReviewStatus(RequirementReviewStatus.PENDING);
        requirement.setReviewedBy(null);
        requirement.setReviewedByName(null);
        requirement.setReviewedAt(null);

        return toDto(requirementRepository.save(requirement));
    }

    @Transactional
    public SkillRequirementDto reviewRequirement(
            Long requirementId,
            ReviewRequirementRequest request,
            String reviewerEmail) {
        CompanyRoleSkillRequirement requirement = findRequirement(requirementId);
        if (requirement.getReviewStatus() != RequirementReviewStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only pending requirements can be reviewed");
        }
        if (request.getAction() == ReviewRequirementRequest.ReviewAction.APPROVE
                && (requirement.getSourceType() == RequirementSourceType.UNSPECIFIED
                || requirement.getSourceReference() == null
                || requirement.getSourceReference().isBlank())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Add a source category and reference before approval");
        }

        User reviewer = userRepository.findByEmail(reviewerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated reviewer not found"));
        requirement.setReviewStatus(request.getAction() == ReviewRequirementRequest.ReviewAction.APPROVE
                ? RequirementReviewStatus.APPROVED
                : RequirementReviewStatus.REJECTED);
        requirement.setReviewedBy(reviewer);
        requirement.setReviewedByName(reviewer.getName());
        requirement.setReviewedAt(Instant.now());
        return toDto(requirementRepository.save(requirement));
    }

    private CompanyRole getRole(Long roleId) {
        return companyRoleRepository.findById(roleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Company role not found"));
    }

    private CompanyRoleSkillRequirement findRequirement(Long requirementId) {
        return requirementRepository.findById(requirementId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Requirement not found"));
    }

    private SkillRequirementDto toDto(CompanyRoleSkillRequirement requirement) {
        return SkillRequirementDto.builder()
                .id(requirement.getId())
                .skillName(requirement.getSkillName())
                .requirementType(requirement.getRequirementType())
                .importance(requirement.getImportance())
                .source(requirement.getSource())
                .sourceType(requirement.getSourceType())
                .sourceReference(requirement.getSourceReference())
                .reviewStatus(requirement.getReviewStatus())
                .reviewedByName(requirement.getReviewedByName())
                .reviewedAt(requirement.getReviewedAt())
                .build();
    }
}
