package com.careerpilot.company.controller;

import com.careerpilot.company.dto.CompanyRoleDto;
import com.careerpilot.company.dto.CompanyRoleRequirementRequest;
import com.careerpilot.company.dto.CreateCompanyRoleRequest;
import com.careerpilot.company.dto.ReviewRequirementRequest;
import com.careerpilot.company.dto.SkillRequirementDto;
import com.careerpilot.company.service.CompanyRoleRequirementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('SUPER_ADMIN')")
@RequiredArgsConstructor
public class CompanyRoleRequirementAdminController {

    private final CompanyRoleRequirementService requirementService;

    @PostMapping("/companies/{companyId}/roles")
    public ResponseEntity<CompanyRoleDto> createRole(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateCompanyRoleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requirementService.createRole(companyId, request));
    }

    @PostMapping("/company-roles/{roleId}/requirements")
    public ResponseEntity<SkillRequirementDto> createRequirement(
            @PathVariable Long roleId,
            @Valid @RequestBody CompanyRoleRequirementRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requirementService.createRequirement(roleId, request));
    }

    @PutMapping("/company-role-requirements/{requirementId}")
    public ResponseEntity<SkillRequirementDto> updateRequirement(
            @PathVariable Long requirementId,
            @Valid @RequestBody CompanyRoleRequirementRequest request) {
        return ResponseEntity.ok(requirementService.updateRequirement(requirementId, request));
    }

    @PatchMapping("/company-role-requirements/{requirementId}/review")
    public ResponseEntity<SkillRequirementDto> reviewRequirement(
            @PathVariable Long requirementId,
            @Valid @RequestBody ReviewRequirementRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(requirementService.reviewRequirement(
                requirementId,
                request,
                authentication.getName()));
    }
}
