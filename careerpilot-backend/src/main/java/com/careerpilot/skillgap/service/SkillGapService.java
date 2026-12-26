package com.careerpilot.skillgap.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.company.entity.CompanyRole;
import com.careerpilot.company.entity.CompanyRoleSkillRequirement;
import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.entity.RequirementSourceType;
import com.careerpilot.company.repository.CompanyRoleSkillRequirementRepository;
import com.careerpilot.resume.entity.Resume;
import com.careerpilot.resume.repository.ResumeRepository;
import com.careerpilot.skillgap.dto.SkillGapAnalysisDto;
import com.careerpilot.skillgap.dto.SkillGapItemDto;
import com.careerpilot.skillgap.entity.SkillGapAnalysis;
import com.careerpilot.skillgap.entity.SkillGapClassification;
import com.careerpilot.skillgap.entity.SkillGapItem;
import com.careerpilot.skillgap.repository.SkillGapAnalysisRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class SkillGapService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final ResumeRepository resumeRepository;
    private final CompanyRoleSkillRequirementRepository requirementRepository;
    private final SkillGapAnalysisRepository analysisRepository;

    @Transactional
    public SkillGapAnalysisDto generateForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Complete your student profile first"));
        CompanyRole role = student.getTargetCompanyRole();
        if (role == null || student.getTargetCompany() == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Choose a target company and role in your profile first");
        }
        if (!role.getCompany().getId().equals(student.getTargetCompany().getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Your selected role does not belong to your target company");
        }
        if (!"ACTIVE".equalsIgnoreCase(role.getStatus())
                || !"ACTIVE".equalsIgnoreCase(role.getCompany().getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Your selected company role is not active");
        }

        Resume resume = resumeRepository.findLatestReadableByStudentId(student.getId(), PageRequest.of(0, 1))
                .stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Upload a successfully extracted resume before comparing skills"));
        if (!"COMPLETED".equalsIgnoreCase(resume.getExtractedTextStatus())
                || resume.getExtractedText() == null
                || resume.getExtractedText().isBlank()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Your latest resume has no readable text. Upload or replace it and try again");
        }

        List<CompanyRoleSkillRequirement> requirements = requirementRepository
                .findByCompanyRoleIdAndReviewStatusOrderById(role.getId(), RequirementReviewStatus.APPROVED);
        if (requirements.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No reviewed requirements are available for this role yet");
        }
        if (requirements.stream().anyMatch(requirement ->
                requirement.getSourceType() == RequirementSourceType.UNSPECIFIED
                        || requirement.getSourceReference() == null
                        || requirement.getSourceReference().isBlank()
                        || requirement.getReviewedByName() == null
                        || requirement.getReviewedAt() == null)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This role has requirements that need source and review details before comparison");
        }

        SkillGapAnalysis analysis = SkillGapAnalysis.builder()
                .student(student)
                .resume(resume)
                .companyRole(role)
                .companyName(role.getCompany().getName())
                .roleName(role.getName())
                .resumeFilename(resume.getOriginalFilename())
                .analysisMethod("RULE_BASED")
                .build();

        for (CompanyRoleSkillRequirement requirement : requirements) {
            boolean mentioned = containsSkill(resume.getExtractedText(), requirement.getSkillName());
            analysis.getItems().add(SkillGapItem.builder()
                    .analysis(analysis)
                    .requirement(requirement)
                    .skillName(requirement.getSkillName())
                    .requirementType(requirement.getRequirementType())
                    .importance(requirement.getImportance())
                    .sourceType(requirement.getSourceType())
                    .source(requirement.getSource())
                    .sourceReference(requirement.getSourceReference())
                    .reviewStatus(requirement.getReviewStatus())
                    .reviewedByName(requirement.getReviewedByName())
                    .reviewedAt(requirement.getReviewedAt())
                    .classification(mentioned
                            ? SkillGapClassification.INFERRED
                            : SkillGapClassification.REQUIRES_VERIFICATION)
                    .explanation(mentioned
                            ? "This skill is mentioned in your resume; it has not been independently verified."
                            : "This skill was not found in your latest readable resume. That does not confirm that you lack it.")
                    .build());
        }

        return toDto(analysisRepository.save(analysis));
    }

    @Transactional(readOnly = true)
    public SkillGapAnalysisDto getLatestForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student profile not found"));
        SkillGapAnalysis analysis = analysisRepository.findFirstByStudentIdOrderByCreatedAtDesc(student.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No skill comparison is available yet"));
        return toDto(analysis);
    }

    private boolean containsSkill(String resumeText, String skillName) {
        String text = normalize(resumeText);
        String skill = normalize(skillName);
        return !skill.isBlank() && (" " + text + " ").contains(" " + skill + " ");
    }

    private String normalize(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFKC)
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^\\p{L}\\p{N}+#.]+", " ")
                .trim()
                .replaceAll("\\s+", " ");
    }

    private SkillGapAnalysisDto toDto(SkillGapAnalysis analysis) {
        List<SkillGapItemDto> items = analysis.getItems().stream()
                .map(item -> new SkillGapItemDto(
                        item.getId(),
                        item.getSkillName(),
                        item.getRequirementType(),
                        item.getImportance(),
                        item.getSourceType(),
                        item.getSource(),
                        item.getSourceReference(),
                        item.getReviewStatus(),
                        item.getReviewedByName(),
                        item.getReviewedAt(),
                        item.getClassification(),
                        item.getExplanation()))
                .toList();

        return new SkillGapAnalysisDto(
                analysis.getId(),
                analysis.getCompanyName(),
                analysis.getRoleName(),
                analysis.getResume() == null ? null : analysis.getResume().getId(),
                analysis.getResumeFilename(),
                analysis.getAnalysisMethod(),
                analysis.getCreatedAt(),
                items);
    }
}
