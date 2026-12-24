package com.careerpilot.analytics.service;

import com.careerpilot.analytics.dto.AnalyticsDtos.*;
import com.careerpilot.assessment.entity.AssessmentAttempt;
import com.careerpilot.assessment.repository.AssessmentAttemptRepository;
import com.careerpilot.codingprofile.entity.CodingProfileSnapshot;
import com.careerpilot.codingprofile.repository.CodingProfileSnapshotRepository;
import com.careerpilot.learning.entity.MaterialAssignment;
import com.careerpilot.learning.entity.StudentMaterialProgress;
import com.careerpilot.learning.repository.MaterialAssignmentRepository;
import com.careerpilot.learning.repository.StudentMaterialProgressRepository;
import com.careerpilot.leetcode.entity.LeetCodeProgressSnapshot;
import com.careerpilot.leetcode.entity.StudentAssignment;
import com.careerpilot.leetcode.repository.LeetCodeProgressSnapshotRepository;
import com.careerpilot.leetcode.repository.StudentAssignmentRepository;
import com.careerpilot.skillgap.entity.SkillGapAnalysis;
import com.careerpilot.skillgap.entity.SkillGapClassification;
import com.careerpilot.skillgap.repository.SkillGapAnalysisRepository;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdvancedAnalyticsService {

    private final StaffService staffService;
    private final StudentRepository studentRepository;
    private final CodingProfileSnapshotRepository codingSnapshotRepository;
    private final LeetCodeProgressSnapshotRepository legacyLeetCodeSnapshotRepository;
    private final StudentAssignmentRepository studentAssignmentRepository;
    private final AssessmentAttemptRepository attemptRepository;
    private final SkillGapAnalysisRepository skillGapAnalysisRepository;
    private final MaterialAssignmentRepository materialAssignmentRepository;
    private final StudentMaterialProgressRepository materialProgressRepository;

    @Transactional(readOnly = true)
    public StudentComprehensiveAnalysisDto analyzeStudentForUser(Long userId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Complete your student profile first"));
        return buildStudentAnalysis(student);
    }

    @Transactional(readOnly = true)
    public StudentComprehensiveAnalysisDto analyzeStudentForStaff(Long staffUserId, boolean isSuperAdmin, Long studentId) {
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));
        return buildStudentAnalysis(student);
    }

    @Transactional(readOnly = true)
    public List<StudentComprehensiveAnalysisDto> getComparisonForStaff(
            Long staffUserId,
            boolean isSuperAdmin,
            String department,
            Integer graduationYear) {
        List<Student> students = getFilteredStudents(staffUserId, isSuperAdmin, department, graduationYear);
        return students.stream()
                .map(this::buildStudentAnalysis)
                .sorted(Comparator.comparing(
                        dto -> dto.overallScore() != null ? dto.overallScore() : -1.0,
                        Comparator.reverseOrder()))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdvancedStaffReportDto buildAdvancedReport(
            Long staffUserId,
            boolean isSuperAdmin,
            String department,
            Integer graduationYear) {
        List<Student> students = getFilteredStudents(staffUserId, isSuperAdmin, department, graduationYear);
        List<StudentComprehensiveAnalysisDto> analyses = students.stream()
                .map(this::buildStudentAnalysis)
                .toList();

        int totalCodingSolved = analyses.stream().mapToInt(StudentComprehensiveAnalysisDto::totalCodingSolved).sum();
        double avgCodingSolved = analyses.isEmpty() ? 0.0 : round1((double) totalCodingSolved / analyses.size());
        double avgTaskCompletion = analyses.isEmpty() ? 0.0
                : round1(analyses.stream().mapToDouble(StudentComprehensiveAnalysisDto::taskCompletionRate).average().orElse(0.0));
        int totalOverdue = (int) analyses.stream().mapToLong(StudentComprehensiveAnalysisDto::overdueTasks).sum();
        int totalMaterialsCompleted = analyses.stream().mapToInt(StudentComprehensiveAnalysisDto::materialsCompleted).sum();

        long totalEasy = analyses.stream().mapToLong(StudentComprehensiveAnalysisDto::easySolved).sum();
        long totalMedium = analyses.stream().mapToLong(StudentComprehensiveAnalysisDto::mediumSolved).sum();
        long totalHard = analyses.stream().mapToLong(StudentComprehensiveAnalysisDto::hardSolved).sum();
        Map<String, Long> diffBreakdown = new LinkedHashMap<>();
        diffBreakdown.put("EASY", totalEasy);
        diffBreakdown.put("MEDIUM", totalMedium);
        diffBreakdown.put("HARD", totalHard);

        Map<String, Integer> platformTotals = new LinkedHashMap<>();
        platformTotals.put("LEETCODE", analyses.stream().mapToInt(StudentComprehensiveAnalysisDto::leetcodeSolved).sum());
        platformTotals.put("GEEKSFORGEEKS", analyses.stream().mapToInt(StudentComprehensiveAnalysisDto::gfgSolved).sum());
        platformTotals.put("HACKERRANK", analyses.stream().mapToInt(StudentComprehensiveAnalysisDto::hackerrankSolved).sum());

        List<GroupSummaryDto> deptGroups = buildGroups(analyses, a ->
                a.department() != null && !a.department().isBlank() ? a.department() : "Unassigned");
        List<GroupSummaryDto> batchGroups = buildGroups(analyses, a ->
                a.graduationYear() != null ? String.valueOf(a.graduationYear()) : "Unassigned");

        List<StudentComprehensiveAnalysisDto> topPerformers = analyses.stream()
                .filter(a -> a.overallScore() != null)
                .sorted(Comparator.comparing(StudentComprehensiveAnalysisDto::overallScore).reversed())
                .limit(10)
                .toList();

        List<StudentComprehensiveAnalysisDto> needingGuidance = analyses.stream()
                .filter(StudentComprehensiveAnalysisDto::needsGuidance)
                .sorted(Comparator.comparing(a -> a.overallScore() != null ? a.overallScore() : 0.0))
                .toList();

        return new AdvancedStaffReportDto(
                analyses.size(),
                totalCodingSolved,
                avgCodingSolved,
                avgTaskCompletion,
                avgNullable(analyses.stream().map(StudentComprehensiveAnalysisDto::aptitudeScore).toList()),
                avgNullable(analyses.stream().map(StudentComprehensiveAnalysisDto::technicalScore).toList()),
                avgNullable(analyses.stream().map(StudentComprehensiveAnalysisDto::interviewScore).toList()),
                totalOverdue,
                totalMaterialsCompleted,
                diffBreakdown,
                platformTotals,
                deptGroups,
                batchGroups,
                topPerformers,
                needingGuidance,
                analyses,
                Instant.now()
        );
    }

    private List<Student> getFilteredStudents(
            Long staffUserId, boolean isSuperAdmin, String department, Integer graduationYear) {
        List<Long> studentIds = staffService.getPermittedStudentIds(staffUserId, isSuperAdmin);
        if (studentIds.isEmpty()) {
            return List.of();
        }
        return studentRepository.findByIdIn(studentIds).stream()
                .filter(s -> department == null || department.isBlank()
                        || (s.getDepartment() != null && s.getDepartment().equalsIgnoreCase(department.trim())))
                .filter(s -> graduationYear == null || graduationYear.equals(s.getGraduationYear()))
                .toList();
    }

    private StudentComprehensiveAnalysisDto buildStudentAnalysis(Student student) {
        Long studentId = student.getId();

        // 1. Coding stats across platforms
        Optional<CodingProfileSnapshot> lcNew = codingSnapshotRepository
                .findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(studentId, "LEETCODE");
        Optional<LeetCodeProgressSnapshot> lcLegacy = legacyLeetCodeSnapshotRepository
                .findFirstByStudentIdOrderBySnapshotDateDesc(studentId);
        Optional<CodingProfileSnapshot> gfg = codingSnapshotRepository
                .findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(studentId, "GEEKSFORGEEKS");
        Optional<CodingProfileSnapshot> hr = codingSnapshotRepository
                .findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(studentId, "HACKERRANK");

        int lcSolved = lcNew.map(CodingProfileSnapshot::getTotalSolved)
                .orElseGet(() -> lcLegacy.map(LeetCodeProgressSnapshot::getTotalSolved).orElse(0));
        int lcEasy = lcNew.map(CodingProfileSnapshot::getEasySolved)
                .orElseGet(() -> lcLegacy.map(LeetCodeProgressSnapshot::getEasySolved).orElse(0));
        int lcMed = lcNew.map(CodingProfileSnapshot::getMediumSolved)
                .orElseGet(() -> lcLegacy.map(LeetCodeProgressSnapshot::getMediumSolved).orElse(0));
        int lcHard = lcNew.map(CodingProfileSnapshot::getHardSolved)
                .orElseGet(() -> lcLegacy.map(LeetCodeProgressSnapshot::getHardSolved).orElse(0));

        int gfgSolved = gfg.map(CodingProfileSnapshot::getTotalSolved).orElse(0);
        int hrSolved = hr.map(CodingProfileSnapshot::getTotalSolved).orElse(0);
        int easy = lcEasy + gfg.map(CodingProfileSnapshot::getEasySolved).orElse(0) + hr.map(CodingProfileSnapshot::getEasySolved).orElse(0);
        int medium = lcMed + gfg.map(CodingProfileSnapshot::getMediumSolved).orElse(0) + hr.map(CodingProfileSnapshot::getMediumSolved).orElse(0);
        int hard = lcHard + gfg.map(CodingProfileSnapshot::getHardSolved).orElse(0) + hr.map(CodingProfileSnapshot::getHardSolved).orElse(0);
        int totalCoding = lcSolved + gfgSolved + hrSolved;

        boolean hasCodingEvidence = totalCoding > 0 || lcNew.isPresent() || lcLegacy.isPresent() || gfg.isPresent() || hr.isPresent();
        Double codingScore = hasCodingEvidence ? round1(Math.min(100.0, (totalCoding / 150.0) * 100.0)) : null;

        // 2. Tasks
        List<StudentAssignment> tasks = studentAssignmentRepository.findByStudentIdOrderByAssignedAtDesc(studentId);
        Instant now = Instant.now();
        long assignedTasks = tasks.size();
        long completedTasks = tasks.stream().filter(t -> "APPROVED".equalsIgnoreCase(t.getStatus())).count();
        long overdueTasks = tasks.stream().filter(t ->
                t.getAssignment().getDueDate() != null
                        && t.getAssignment().getDueDate().isBefore(now)
                        && ("ASSIGNED".equalsIgnoreCase(t.getStatus())
                                || "IN_PROGRESS".equalsIgnoreCase(t.getStatus())
                                || "OVERDUE".equalsIgnoreCase(t.getStatus())
                                || "NEEDS_CORRECTION".equalsIgnoreCase(t.getStatus()))).count();
        long pendingTasks = Math.max(0, assignedTasks - completedTasks);
        double taskRate = assignedTasks > 0 ? round1(((double) completedTasks / assignedTasks) * 100.0) : 0.0;

        // 3. Assessments & Mock Interviews
        List<AssessmentAttempt> attempts = attemptRepository.findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .filter(a -> List.of("SUBMITTED", "AUTO_SUBMITTED", "EVALUATED").contains(a.getStatus()))
                .filter(a -> a.getAssessment().getTotalMarks() != null
                        && a.getAssessment().getTotalMarks().compareTo(BigDecimal.ZERO) > 0)
                .toList();

        Double aptitudeScore = avgRoundPercentage(attempts, "APTITUDE");
        Double technicalScore = avgRoundPercentage(attempts, "TECHNICAL");
        Double codingAssessmentScore = avgRoundPercentage(attempts, "CODING");
        Double interviewScore = avgRoundPercentage(attempts, "HR");

        // 4. Resume skill gaps (REQUIRES_VERIFICATION)
        List<String> missingSkills = skillGapAnalysisRepository.findFirstByStudentIdOrderByCreatedAtDesc(studentId)
                .map(SkillGapAnalysis::getItems)
                .orElse(List.of())
                .stream()
                .filter(i -> i.getClassification() == SkillGapClassification.REQUIRES_VERIFICATION)
                .map(i -> i.getSkillName())
                .distinct()
                .toList();

        // 5. Learning materials progress
        List<MaterialAssignment> matAssignments = materialAssignmentRepository.findByStudentIdOrderByAssignedAtDesc(studentId);
        List<StudentMaterialProgress> matProgress = materialProgressRepository.findByStudentId(studentId);
        int matCompleted = (int) matProgress.stream().filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus())).count();

        // 6. Weak areas & recommendations
        List<String> weakAreas = new ArrayList<>();
        List<SkillRecommendationDto> recs = new ArrayList<>();

        if (codingScore != null && codingScore < 50.0) {
            weakAreas.add("Coding Practice Volume");
            recs.add(new SkillRecommendationDto("Coding Practice", "HIGH",
                    "Only " + totalCoding + " total problems solved across linked platforms.",
                    "Solve at least 5 Medium problems weekly across Arrays, Trees, Graphs, and DP."));
        } else if (hasCodingEvidence && (medium + hard) < 15) {
            weakAreas.add("Medium/Hard Problem Solving");
            recs.add(new SkillRecommendationDto("Algorithm Depth", "MEDIUM",
                    "Limited Medium/Hard problem coverage (" + (medium + hard) + " solved).",
                    "Shift focus from Easy warmups to timed Medium interview patterns."));
        }
        if (overdueTasks > 0) {
            weakAreas.add("Task Deadlines (" + overdueTasks + " overdue)");
            recs.add(new SkillRecommendationDto("Consistency", "HIGH",
                    overdueTasks + " assigned task(s) are past their deadline.",
                    "Prioritize clearing overdue tasks and submit solutions for staff review."));
        }
        if (aptitudeScore != null && aptitudeScore < 60.0) {
            weakAreas.add("Quantitative & Logical Aptitude");
            recs.add(new SkillRecommendationDto("Aptitude", "HIGH",
                    "Average aptitude assessment score is " + aptitudeScore + "%.",
                    "Review Quantitative Aptitude and Logical Reasoning modules in Study Materials."));
        }
        if (technicalScore != null && technicalScore < 60.0) {
            weakAreas.add("Technical Fundamentals");
            recs.add(new SkillRecommendationDto("Technical Knowledge", "HIGH",
                    "Average technical round score is " + technicalScore + "%.",
                    "Revisit CS fundamentals, OOP, DBMS, and role-specific topics, then retake a mock assessment."));
        }
        if (codingAssessmentScore != null && codingAssessmentScore < 60.0) {
            weakAreas.add("Timed Coding Assessments");
            recs.add(new SkillRecommendationDto("Timed Coding", "MEDIUM",
                    "Average timed coding round score is " + codingAssessmentScore + "%.",
                    "Practice timed problem sets simulating live assessment constraints."));
        }
        if (interviewScore != null && interviewScore < 60.0) {
            weakAreas.add("HR & Communication Round");
            recs.add(new SkillRecommendationDto("Interview Performance", "MEDIUM",
                    "Average HR mock interview score is " + interviewScore + "%.",
                    "Schedule additional mock interviews and structure answers with the STAR method."));
        }
        if (!missingSkills.isEmpty()) {
            recs.add(new SkillRecommendationDto("Target Role Skills", "MEDIUM",
                    "Resume does not yet mention: " + String.join(", ", missingSkills.stream().limit(5).toList()),
                    "Verify proficiency in these skills and highlight concrete projects on your resume."));
        }

        // 7. Overall score (average of available dimensions only — never fabricate missing dimensions)
        List<Double> dimensions = new ArrayList<>();
        if (codingScore != null) dimensions.add(codingScore);
        if (assignedTasks > 0) dimensions.add(taskRate);
        if (aptitudeScore != null) dimensions.add(aptitudeScore);
        if (technicalScore != null) dimensions.add(technicalScore);
        if (codingAssessmentScore != null) dimensions.add(codingAssessmentScore);
        if (interviewScore != null) dimensions.add(interviewScore);

        Double overallScore = dimensions.isEmpty() ? null
                : round1(dimensions.stream().mapToDouble(Double::doubleValue).average().orElse(0.0));

        boolean needsGuidance = overdueTasks > 0
                || (overallScore != null && overallScore < 55.0)
                || weakAreas.size() >= 2;

        String readinessLevel;
        if (overallScore == null) {
            readinessLevel = "INSUFFICIENT_DATA";
        } else if (overallScore >= 75.0 && overdueTasks == 0) {
            readinessLevel = "STRONG";
        } else if (overallScore >= 55.0 && overdueTasks == 0) {
            readinessLevel = "ON_TRACK";
        } else {
            readinessLevel = "NEEDS_GUIDANCE";
        }

        Map<String, Integer> platformBreakdown = new LinkedHashMap<>();
        platformBreakdown.put("LEETCODE", lcSolved);
        platformBreakdown.put("GEEKSFORGEEKS", gfgSolved);
        platformBreakdown.put("HACKERRANK", hrSolved);

        return new StudentComprehensiveAnalysisDto(
                studentId,
                student.getUser().getName(),
                student.getUser().getEmail(),
                student.getDepartment(),
                student.getGraduationYear(),
                lcSolved, gfgSolved, hrSolved, totalCoding,
                easy, medium, hard, codingScore,
                assignedTasks, completedTasks, pendingTasks, overdueTasks, taskRate,
                aptitudeScore, technicalScore, codingAssessmentScore, interviewScore,
                attempts.size(),
                matAssignments.size(), matCompleted,
                overallScore, readinessLevel, needsGuidance,
                weakAreas, missingSkills, recs, platformBreakdown,
                Instant.now()
        );
    }

    private Double avgRoundPercentage(List<AssessmentAttempt> attempts, String roundType) {
        List<Double> pcts = attempts.stream()
                .filter(a -> roundType.equalsIgnoreCase(a.getAssessment().getRoundType()))
                .filter(a -> a.getTotalScore() != null)
                .map(a -> (a.getTotalScore().doubleValue() / a.getAssessment().getTotalMarks().doubleValue()) * 100.0)
                .toList();
        return pcts.isEmpty() ? null : round1(pcts.stream().mapToDouble(Double::doubleValue).average().orElse(0.0));
    }

    private List<GroupSummaryDto> buildGroups(
            List<StudentComprehensiveAnalysisDto> analyses,
            java.util.function.Function<StudentComprehensiveAnalysisDto, String> keyExtractor) {
        Map<String, List<StudentComprehensiveAnalysisDto>> grouped = analyses.stream()
                .collect(Collectors.groupingBy(keyExtractor, TreeMap::new, Collectors.toList()));
        List<GroupSummaryDto> list = new ArrayList<>();
        for (Map.Entry<String, List<StudentComprehensiveAnalysisDto>> entry : grouped.entrySet()) {
            List<StudentComprehensiveAnalysisDto> items = entry.getValue();
            double avgSolved = round1(items.stream().mapToInt(StudentComprehensiveAnalysisDto::totalCodingSolved).average().orElse(0.0));
            double avgTask = round1(items.stream().mapToDouble(StudentComprehensiveAnalysisDto::taskCompletionRate).average().orElse(0.0));
            int needGuidance = (int) items.stream().filter(StudentComprehensiveAnalysisDto::needsGuidance).count();
            list.add(new GroupSummaryDto(
                    entry.getKey(),
                    items.size(),
                    avgSolved,
                    avgTask,
                    avgNullable(items.stream().map(StudentComprehensiveAnalysisDto::aptitudeScore).toList()),
                    avgNullable(items.stream().map(StudentComprehensiveAnalysisDto::technicalScore).toList()),
                    avgNullable(items.stream().map(StudentComprehensiveAnalysisDto::interviewScore).toList()),
                    avgNullable(items.stream().map(StudentComprehensiveAnalysisDto::overallScore).toList()),
                    needGuidance
            ));
        }
        return list;
    }

    private Double avgNullable(List<Double> values) {
        List<Double> nonNull = values.stream().filter(Objects::nonNull).toList();
        return nonNull.isEmpty() ? null : round1(nonNull.stream().mapToDouble(Double::doubleValue).average().orElse(0.0));
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
