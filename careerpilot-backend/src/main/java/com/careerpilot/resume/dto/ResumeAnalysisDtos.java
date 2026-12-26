package com.careerpilot.resume.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class ResumeAnalysisDtos {

    private ResumeAnalysisDtos() {}

    public record AnalyzeResumeRequest(String jobDescription) {}

    public record ResumeAnalysisDto(
            Long id,
            Long resumeId,
            String originalFilename,
            Integer versionNumber,
            BigDecimal overallScore,
            BigDecimal atsScore,
            Integer wordCount,
            String analysisProvider,
            String summary,
            String disclaimer,
            List<String> skillsDetected,
            List<String> missingCriticalSkills,
            Map<String, BigDecimal> sectionScores,
            String educationFeedback,
            String experienceFeedback,
            String projectsFeedback,
            String certificationsFeedback,
            String formattingFeedback,
            String atsFeedback,
            List<String> grammarSuggestions,
            String jobDescription,
            BigDecimal jdMatchScore,
            List<String> jdMatchedKeywords,
            List<String> jdMissingKeywords,
            List<String> recommendations,
            Instant analyzedAt
    ) {}

    public record ResumeHistoryItemDto(
            Long resumeId,
            String originalFilename,
            Integer versionNumber,
            Long fileSizeBytes,
            String extractedTextStatus,
            String analysisStatus,
            BigDecimal overallScore,
            BigDecimal atsScore,
            BigDecimal jdMatchScore,
            Instant uploadedAt,
            Instant analyzedAt
    ) {}
}
