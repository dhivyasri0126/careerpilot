package com.careerpilot.skillgap.dto;

import java.time.Instant;
import java.util.List;

public record SkillGapAnalysisDto(
        Long id,
        String companyName,
        String roleName,
        Long resumeId,
        String resumeFilename,
        String analysisMethod,
        Instant createdAt,
        List<SkillGapItemDto> items) {
}
