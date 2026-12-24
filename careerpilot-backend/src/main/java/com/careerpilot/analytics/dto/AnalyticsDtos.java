package com.careerpilot.analytics.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AnalyticsDtos {

    private AnalyticsDtos() {}

    public record SkillRecommendationDto(
            String area,
            String severity, // HIGH, MEDIUM, LOW
            String reason,
            String recommendation
    ) {}

    public record StudentComprehensiveAnalysisDto(
            Long studentId,
            String studentName,
            String studentEmail,
            String department,
            Integer graduationYear,
            // Coding stats across platforms
            int leetcodeSolved,
            int gfgSolved,
            int hackerrankSolved,
            int totalCodingSolved,
            int easySolved,
            int mediumSolved,
            int hardSolved,
            Double codingScore,
            // Tasks
            long assignedTasks,
            long completedTasks,
            long pendingTasks,
            long overdueTasks,
            double taskCompletionRate,
            // Assessments & Mock Interviews
            Double aptitudeScore,
            Double technicalScore,
            Double codingAssessmentScore,
            Double interviewScore,
            int assessmentsCompleted,
            // Learning materials
            int materialsAssigned,
            int materialsCompleted,
            // Overall readiness index (null if no data)
            Double overallScore,
            String readinessLevel, // STRONG, ON_TRACK, NEEDS_GUIDANCE, INSUFFICIENT_DATA
            boolean needsGuidance,
            // Skill gap findings
            List<String> weakAreas,
            List<String> missingSkills,
            List<SkillRecommendationDto> recommendations,
            Map<String, Integer> platformBreakdown,
            Instant generatedAt
    ) {}

    public record GroupSummaryDto(
            String groupKey,
            int studentCount,
            double avgCodingSolved,
            double avgTaskCompletionRate,
            Double avgAptitudeScore,
            Double avgTechnicalScore,
            Double avgInterviewScore,
            Double avgOverallScore,
            int studentsNeedingGuidance
    ) {}

    public record AdvancedStaffReportDto(
            int totalStudents,
            int totalCodingSolved,
            double avgCodingSolved,
            double avgTaskCompletionRate,
            Double avgAptitudeScore,
            Double avgTechnicalScore,
            Double avgInterviewScore,
            int totalOverdueTasks,
            int totalMaterialsCompleted,
            Map<String, Long> difficultyBreakdown,
            Map<String, Integer> platformTotals,
            List<GroupSummaryDto> departmentBreakdown,
            List<GroupSummaryDto> batchBreakdown,
            List<StudentComprehensiveAnalysisDto> topPerformers,
            List<StudentComprehensiveAnalysisDto> studentsNeedingGuidance,
            List<StudentComprehensiveAnalysisDto> allStudents,
            Instant generatedAt
    ) {}
}
