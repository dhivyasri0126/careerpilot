package com.careerpilot.company.repository;

import com.careerpilot.company.entity.CompanyRoleSkillRequirement;
import com.careerpilot.company.entity.RequirementReviewStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanyRoleSkillRequirementRepository extends JpaRepository<CompanyRoleSkillRequirement, Long> {
    List<CompanyRoleSkillRequirement> findByCompanyRoleIdOrderById(Long companyRoleId);

    List<CompanyRoleSkillRequirement> findByCompanyRoleIdAndReviewStatusOrderById(
            Long companyRoleId,
            RequirementReviewStatus reviewStatus);
}
