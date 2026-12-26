package com.careerpilot.staff.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.*;
import com.careerpilot.leetcode.entity.LeetCodeProgressSnapshot;
import com.careerpilot.leetcode.entity.StudentAssignment;
import com.careerpilot.leetcode.entity.StudentLeetCodeProfile;
import com.careerpilot.leetcode.repository.*;
<<<<<<< HEAD
import com.careerpilot.leetcode.service.LeetCodeActivityService;
import com.careerpilot.leetcode.service.LeetCodeProgressSyncService;
=======
>>>>>>> divya/main
import com.careerpilot.staff.dto.AssignStudentRequest;
import com.careerpilot.staff.dto.StaffDashboardSummaryDto;
import com.careerpilot.staff.dto.StaffProgressReportDto;
import com.careerpilot.staff.dto.StaffStudentSummaryDto;
import com.careerpilot.staff.entity.StaffStudent;
import com.careerpilot.staff.repository.StaffStudentRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class StaffService {

    private final StaffStudentRepository staffStudentRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final StudentLeetCodeProfileRepository profileRepository;
    private final LeetCodeProgressSnapshotRepository snapshotRepository;
    private final StudentAssignmentRepository studentAssignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
<<<<<<< HEAD
    private final LeetCodeProgressSyncService leetCodeProgressSyncService;
    private final LeetCodeActivityService leetCodeActivityService;
=======
>>>>>>> divya/main

    private static final Pattern USERNAME_PATTERN = Pattern.compile("leetcode\\.com/(?:u/)?([A-Za-z0-9_\\-\\.]+)/?");

    public void validateStaffAccessToStudent(Long staffUserId, boolean isSuperAdmin, Long studentId) {
        if (isSuperAdmin) {
            return;
        }
        if (!staffStudentRepository.existsByStaffUser_IdAndStudent_Id(staffUserId, studentId)) {
            throw new AccessDeniedException("Access denied: Student is not assigned to your staff account");
        }
    }

    public List<Long> getPermittedStudentIds(Long staffUserId, boolean isSuperAdmin) {
        if (isSuperAdmin) {
            return studentRepository.findAll().stream().map(Student::getId).toList();
        }
        return staffStudentRepository.findStudentIdsByStaffUserId(staffUserId);
    }

    @Transactional(readOnly = true)
    public StaffDashboardSummaryDto getDashboardSummary(Long staffUserId, boolean isSuperAdmin) {
        List<Long> studentIds = getPermittedStudentIds(staffUserId, isSuperAdmin);
        if (studentIds.isEmpty()) {
            return StaffDashboardSummaryDto.builder()
                    .totalAssignedStudents(0)
                    .profileSubmittedCount(0)
                    .profileNotSubmittedCount(0)
                    .totalAssignedProblems(0)
                    .pendingSubmissions(0)
                    .studentsMeetingTarget(0)
                    .overallCompletionRate(0.0)
                    .totalApprovedSubmissions(0)
                    .totalOverdueAssignments(0)
                    .build();
        }

        long totalAssigned = studentIds.size();
        long submittedProfiles = profileRepository.countByStudentIdIn(studentIds);
        long notSubmittedProfiles = Math.max(0, totalAssigned - submittedProfiles);

        long totalAssignedProblems = studentAssignmentRepository.countByStudentIdIn(studentIds);
        long pendingSubmissions = submissionRepository.countByStudentIdsAndReviewStatus(studentIds, "PENDING");
        long approvedSubmissions = studentAssignmentRepository.countByStudentIdInAndStatus(studentIds, "APPROVED");

        double completionRate = totalAssignedProblems > 0 
                ? ((double) approvedSubmissions / totalAssignedProblems) * 100.0 
                : 0.0;

        List<StudentAssignment> overdueList = studentAssignmentRepository.findOverdueAssignmentsForStudents(studentIds);

        // Count students meeting targets (where latest snapshot totalSolved >= targetProblems > 0)
        long meetingTargetCount = 0;
        for (Long sId : studentIds) {
            Optional<LeetCodeProgressSnapshot> snapOpt = snapshotRepository.findFirstByStudentIdOrderBySnapshotDateDesc(sId);
            if (snapOpt.isPresent()) {
                LeetCodeProgressSnapshot snap = snapOpt.get();
                if (snap.getTargetProblems() != null && snap.getTargetProblems() > 0 && snap.getTotalSolved() >= snap.getTargetProblems()) {
                    meetingTargetCount++;
                }
            }
        }

        return StaffDashboardSummaryDto.builder()
                .totalAssignedStudents(totalAssigned)
                .profileSubmittedCount(submittedProfiles)
                .profileNotSubmittedCount(notSubmittedProfiles)
                .totalAssignedProblems(totalAssignedProblems)
                .pendingSubmissions(pendingSubmissions)
                .studentsMeetingTarget(meetingTargetCount)
                .overallCompletionRate(Math.round(completionRate * 10.0) / 10.0)
                .totalApprovedSubmissions(approvedSubmissions)
                .totalOverdueAssignments(overdueList.size())
                .build();
    }

    @Transactional(readOnly = true)
    public Page<StaffStudentSummaryDto> getAssignedStudents(
            Long staffUserId,
            boolean isSuperAdmin,
            String search,
            String department,
            Integer graduationYear,
            Pageable pageable) {

        List<Long> studentIds = getPermittedStudentIds(staffUserId, isSuperAdmin);
        if (studentIds.isEmpty()) {
            return new PageImpl<>(Collections.emptyList(), pageable, 0);
        }

        String searchParam = (search != null && !search.trim().isEmpty()) ? search.trim().toLowerCase() : null;
        String deptParam = (department != null && !department.trim().isEmpty()) ? department.trim().toLowerCase() : null;

        Specification<Student> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(root.get("id").in(studentIds));

            if (searchParam != null) {
                String pattern = "%" + searchParam + "%";
                Predicate byName = cb.like(cb.lower(root.get("user").get("name")), pattern);
                Predicate byEmail = cb.like(cb.lower(root.get("user").get("email")), pattern);
                Predicate byCollege = cb.like(cb.lower(cb.coalesce(root.get("college"), "")), pattern);
                predicates.add(cb.or(byName, byEmail, byCollege));
            }

            if (deptParam != null) {
                predicates.add(cb.like(cb.lower(cb.coalesce(root.get("department"), "")), "%" + deptParam + "%"));
            }

            if (graduationYear != null) {
                predicates.add(cb.equal(root.get("graduationYear"), graduationYear));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Student> studentPage = studentRepository.findAll(spec, pageable);

        List<StaffStudentSummaryDto> summaries = studentPage.getContent().stream()
                .map(this::buildStudentSummary)
                .collect(Collectors.toList());

        return new PageImpl<>(summaries, pageable, studentPage.getTotalElements());
    }

    @Transactional(readOnly = true)
    public StaffStudentSummaryDto getStudentDetail(Long staffUserId, boolean isSuperAdmin, Long studentId) {
        validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));

        return buildStudentSummary(student);
    }

<<<<<<< HEAD
    public StaffLeetCodeRefreshResponse refreshStudentLeetCodeProgress(
            Long staffUserId,
            boolean isSuperAdmin,
            Long studentId) {
        validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));

        return leetCodeProgressSyncService.syncStudentProgressForStaff(student.getUser().getId(), studentId);
    }

    @Transactional(readOnly = true)
    public List<LeetCodeSubmissionActivityDto> getStudentLeetCodeActivity(
            Long staffUserId,
            boolean isSuperAdmin,
            Long studentId) {
        validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        return leetCodeActivityService.getRecentActivity(studentId);
    }

=======
>>>>>>> divya/main
    @Transactional
    public StudentLeetCodeProfileDto verifyStudentLeetCodeProfile(
            Long staffUserId,
            boolean isSuperAdmin,
            Long studentId,
            LeetCodeProfileVerificationRequest request) {

        validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);

        User staffUser = userRepository.findById(staffUserId)
                .orElseThrow(() -> new IllegalArgumentException("Staff user not found"));

        StudentLeetCodeProfile profile = profileRepository.findByStudentId(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student has not submitted a LeetCode profile yet"));

        String newStatus = request.getStatus().trim().toUpperCase();
        if (!newStatus.equals("VERIFIED") && !newStatus.equals("NEEDS_CORRECTION")) {
            throw new IllegalArgumentException("Status must be either VERIFIED or NEEDS_CORRECTION");
        }

        profile.setStatus(newStatus);
        profile.setStaffFeedback(request.getStaffFeedback());
        profile.setVerifiedBy(staffUser);
        profile.setVerifiedAt(Instant.now());

        StudentLeetCodeProfile saved = profileRepository.save(profile);
        return mapToProfileDto(saved);
    }

    @Transactional
    public LeetCodeProgressSnapshotDto recordProgressSnapshot(
            Long staffUserId,
            boolean isSuperAdmin,
            Long studentId,
            CreateProgressSnapshotRequest request) {

        validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));

        User staffUser = userRepository.findById(staffUserId)
                .orElseThrow(() -> new IllegalArgumentException("Staff user not found"));

        int total = request.getEasySolved() + request.getMediumSolved() + request.getHardSolved();

        // Previous snapshot for diff comparison
        Optional<LeetCodeProgressSnapshot> previousOpt = snapshotRepository.findFirstByStudentIdOrderBySnapshotDateDesc(studentId);

        LeetCodeProgressSnapshot snapshot = LeetCodeProgressSnapshot.builder()
                .student(student)
                .easySolved(request.getEasySolved())
                .mediumSolved(request.getMediumSolved())
                .hardSolved(request.getHardSolved())
                .totalSolved(total)
<<<<<<< HEAD
                .totalSubmissions(previousOpt.map(LeetCodeProgressSnapshot::getTotalSubmissions).orElse(null))
=======
>>>>>>> divya/main
                .contestRating(request.getContestRating())
                .targetProblems(request.getTargetProblems() != null ? request.getTargetProblems() : 0)
                .source("MANUAL")
                .recordedBy(staffUser)
                .notes(request.getNotes())
                .snapshotDate(Instant.now())
                .build();

        LeetCodeProgressSnapshot saved = snapshotRepository.save(snapshot);
        return mapToSnapshotDto(saved, previousOpt.orElse(null));
    }

    @Transactional(readOnly = true)
    public List<LeetCodeProgressSnapshotDto> getProgressSnapshots(Long staffUserId, boolean isSuperAdmin, Long studentId) {
        validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);

        List<LeetCodeProgressSnapshot> list = snapshotRepository.findByStudentIdOrderBySnapshotDateDesc(studentId);
        List<LeetCodeProgressSnapshotDto> dtos = new ArrayList<>();

        for (int i = 0; i < list.size(); i++) {
            LeetCodeProgressSnapshot current = list.get(i);
            LeetCodeProgressSnapshot previous = (i + 1 < list.size()) ? list.get(i + 1) : null;
            dtos.add(mapToSnapshotDto(current, previous));
        }

        return dtos;
    }

    @Transactional(readOnly = true)
    public StaffProgressReportDto getProgressReports(Long staffUserId, boolean isSuperAdmin, String department, Integer graduationYear) {
        List<Long> studentIds = getPermittedStudentIds(staffUserId, isSuperAdmin);
        if (studentIds.isEmpty()) {
            return StaffProgressReportDto.builder()
                    .totalAssignedStudents(0)
                    .totalSolvedProblems(0)
                    .totalEasySolved(0)
                    .totalMediumSolved(0)
                    .totalHardSolved(0)
                    .averageProblemsSolved(0.0)
                    .overallCompletionRate(0.0)
                    .overdueAssignmentsTotal(0)
                    .difficultyBreakdown(Map.of("EASY", 0L, "MEDIUM", 0L, "HARD", 0L))
                    .students(Collections.emptyList())
                    .studentsNeedingSupport(Collections.emptyList())
                    .build();
        }

        List<Student> students = studentRepository.findByIdIn(studentIds);

        if (department != null && !department.isBlank()) {
            students = students.stream().filter(s -> department.equalsIgnoreCase(s.getDepartment())).toList();
        }
        if (graduationYear != null) {
            students = students.stream().filter(s -> graduationYear.equals(s.getGraduationYear())).toList();
        }

        List<StaffStudentSummaryDto> summaries = students.stream()
                .map(this::buildStudentSummary)
                .collect(Collectors.toList());

        long totalEasy = summaries.stream().mapToLong(s -> s.getEasySolved() != null ? s.getEasySolved() : 0).sum();
        long totalMedium = summaries.stream().mapToLong(s -> s.getMediumSolved() != null ? s.getMediumSolved() : 0).sum();
        long totalHard = summaries.stream().mapToLong(s -> s.getHardSolved() != null ? s.getHardSolved() : 0).sum();
        long totalSolved = totalEasy + totalMedium + totalHard;
        double avgSolved = summaries.isEmpty() ? 0.0 : (double) totalSolved / summaries.size();

        long totalAssigned = summaries.stream().mapToLong(StaffStudentSummaryDto::getAssignedCount).sum();
        long totalCompleted = summaries.stream().mapToLong(StaffStudentSummaryDto::getCompletedCount).sum();
        double completionRate = totalAssigned > 0 ? ((double) totalCompleted / totalAssigned) * 100.0 : 0.0;
        long totalOverdue = summaries.stream().mapToLong(StaffStudentSummaryDto::getOverdueCount).sum();

        List<StaffStudentSummaryDto> needingSupport = summaries.stream()
                .filter(StaffStudentSummaryDto::isNeedsSupport)
                .collect(Collectors.toList());

        Map<String, Long> breakdown = new LinkedHashMap<>();
        breakdown.put("EASY", totalEasy);
        breakdown.put("MEDIUM", totalMedium);
        breakdown.put("HARD", totalHard);

        return StaffProgressReportDto.builder()
                .totalAssignedStudents(summaries.size())
                .totalSolvedProblems(totalSolved)
                .totalEasySolved(totalEasy)
                .totalMediumSolved(totalMedium)
                .totalHardSolved(totalHard)
                .averageProblemsSolved(Math.round(avgSolved * 10.0) / 10.0)
                .overallCompletionRate(Math.round(completionRate * 10.0) / 10.0)
                .overdueAssignmentsTotal(totalOverdue)
                .difficultyBreakdown(breakdown)
                .students(summaries)
                .studentsNeedingSupport(needingSupport)
                .build();
    }

    @Transactional(readOnly = true)
    public byte[] generateProgressReportCsv(Long staffUserId, boolean isSuperAdmin, String department, Integer graduationYear) {
        StaffProgressReportDto report = getProgressReports(staffUserId, isSuperAdmin, department, graduationYear);

        StringBuilder sb = new StringBuilder();
        sb.append("Student ID,Name,Email,Department,Graduation Year,LeetCode Username,Profile Status,Easy Solved,Medium Solved,Hard Solved,Total Solved,Target Problems,Meeting Target,Assigned Tasks,Completed Tasks,Overdue Tasks,Completion Rate %,Needs Support\n");

        for (StaffStudentSummaryDto s : report.getStudents()) {
            sb.append(escapeCsv(String.valueOf(s.getStudentId()))).append(",");
            sb.append(escapeCsv(s.getName())).append(",");
            sb.append(escapeCsv(s.getEmail())).append(",");
            sb.append(escapeCsv(s.getDepartment())).append(",");
            sb.append(escapeCsv(String.valueOf(s.getGraduationYear() != null ? s.getGraduationYear() : ""))).append(",");
            sb.append(escapeCsv(s.getLeetcodeUsername())).append(",");
            sb.append(escapeCsv(s.getProfileStatus())).append(",");
            sb.append(s.getEasySolved() != null ? s.getEasySolved() : 0).append(",");
            sb.append(s.getMediumSolved() != null ? s.getMediumSolved() : 0).append(",");
            sb.append(s.getHardSolved() != null ? s.getHardSolved() : 0).append(",");
            sb.append(s.getTotalSolved() != null ? s.getTotalSolved() : 0).append(",");
            sb.append(s.getTargetProblems() != null ? s.getTargetProblems() : 0).append(",");
            sb.append(s.isMeetingTarget() ? "YES" : "NO").append(",");
            sb.append(s.getAssignedCount()).append(",");
            sb.append(s.getCompletedCount()).append(",");
            sb.append(s.getOverdueCount()).append(",");
            sb.append(s.getAssignmentCompletionRate()).append(",");
            sb.append(s.isNeedsSupport() ? "YES" : "NO").append("\n");
        }

        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    @Transactional
    public Map<String, Object> assignStudentsToStaff(Long currentUserId, boolean isSuperAdmin, AssignStudentRequest request) {
        Long targetStaffId = (isSuperAdmin && request.getStaffUserId() != null) ? request.getStaffUserId() : currentUserId;

        User staffUser = userRepository.findById(targetStaffId)
                .orElseThrow(() -> new IllegalArgumentException("Staff user not found: " + targetStaffId));

        if (!staffUser.getRole().getName().equalsIgnoreCase("STAFF") && !staffUser.getRole().getName().equalsIgnoreCase("SUPER_ADMIN")) {
            throw new IllegalArgumentException("Assigned user must have STAFF or SUPER_ADMIN role");
        }

        int newlyAssigned = 0;
        for (Long studentId : request.getStudentIds()) {
            if (!staffStudentRepository.existsByStaffUser_IdAndStudent_Id(targetStaffId, studentId)) {
                Student student = studentRepository.findById(studentId)
                        .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));

                StaffStudent mapping = StaffStudent.builder()
                        .staffUser(staffUser)
                        .student(student)
                        .build();

                staffStudentRepository.save(mapping);
                newlyAssigned++;
            }
        }

        return Map.of(
                "message", "Students assigned successfully",
                "staffUserId", targetStaffId,
                "assignedCount", newlyAssigned
        );
    }

    @Transactional
    public void unassignStudent(Long currentUserId, boolean isSuperAdmin, Long studentId) {
        if (isSuperAdmin) {
            staffStudentRepository.deleteByStaffUser_IdAndStudent_Id(currentUserId, studentId);
        } else {
            staffStudentRepository.deleteByStaffUser_IdAndStudent_Id(currentUserId, studentId);
        }
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAvailableStudentsForAssignment(Long staffUserId, boolean isSuperAdmin) {
        List<Long> alreadyAssigned = isSuperAdmin 
                ? Collections.emptyList() 
                : staffStudentRepository.findStudentIdsByStaffUserId(staffUserId);

        return studentRepository.findAll().stream()
                .filter(s -> !alreadyAssigned.contains(s.getId()))
                .map(s -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("id", s.getId());
                    map.put("userId", s.getUser().getId());
                    map.put("name", s.getUser().getName());
                    map.put("email", s.getUser().getEmail());
                    map.put("department", s.getDepartment());
                    map.put("graduationYear", s.getGraduationYear());
                    return map;
                })
                .collect(Collectors.toList());
    }

    private StaffStudentSummaryDto buildStudentSummary(Student student) {
        Optional<StudentLeetCodeProfile> profileOpt = profileRepository.findByStudentId(student.getId());
        Optional<LeetCodeProgressSnapshot> snapshotOpt = snapshotRepository.findFirstByStudentIdOrderBySnapshotDateDesc(student.getId());
        List<StudentAssignment> assignments = studentAssignmentRepository.findByStudentIdOrderByAssignedAtDesc(student.getId());

        long assignedCount = assignments.size();
        long completedCount = assignments.stream().filter(a -> "APPROVED".equalsIgnoreCase(a.getStatus())).count();
        long overdueCount = assignments.stream()
                .filter(a -> a.getAssignment().getDueDate() != null 
                        && a.getAssignment().getDueDate().isBefore(Instant.now())
                        && ("ASSIGNED".equalsIgnoreCase(a.getStatus()) || "IN_PROGRESS".equalsIgnoreCase(a.getStatus())))
                .count();

        double completionRate = assignedCount > 0 ? ((double) completedCount / assignedCount) * 100.0 : 0.0;

        Integer totalSolved = snapshotOpt.map(LeetCodeProgressSnapshot::getTotalSolved).orElse(0);
        Integer target = snapshotOpt.map(LeetCodeProgressSnapshot::getTargetProblems).orElse(0);
        boolean meetingTarget = target != null && target > 0 && totalSolved >= target;

        // Needs support if: profile needs correction OR overdue > 0 OR completionRate < 50% with > 2 assignments
        boolean needsSupport = profileOpt.map(p -> "NEEDS_CORRECTION".equalsIgnoreCase(p.getStatus())).orElse(false)
                || overdueCount > 0
                || (assignedCount >= 2 && completionRate < 50.0);

        return StaffStudentSummaryDto.builder()
                .studentId(student.getId())
                .userId(student.getUser().getId())
                .name(student.getUser().getName())
                .email(student.getUser().getEmail())
                .college(student.getCollege())
                .department(student.getDepartment())
                .graduationYear(student.getGraduationYear())
                .phone(student.getPhone())
                .leetcodeUrl(profileOpt.map(StudentLeetCodeProfile::getLeetcodeUrl).orElse(null))
                .leetcodeUsername(profileOpt.map(StudentLeetCodeProfile::getLeetcodeUsername).orElse(null))
                .profileStatus(profileOpt.map(StudentLeetCodeProfile::getStatus).orElse("NOT_SUBMITTED"))
                .profileStaffFeedback(profileOpt.map(StudentLeetCodeProfile::getStaffFeedback).orElse(null))
                .profileSubmittedAt(profileOpt.map(StudentLeetCodeProfile::getCreatedAt).orElse(null))
                .profileUpdatedAt(profileOpt.map(StudentLeetCodeProfile::getUpdatedAt).orElse(null))
                .easySolved(snapshotOpt.map(LeetCodeProgressSnapshot::getEasySolved).orElse(0))
                .mediumSolved(snapshotOpt.map(LeetCodeProgressSnapshot::getMediumSolved).orElse(0))
                .hardSolved(snapshotOpt.map(LeetCodeProgressSnapshot::getHardSolved).orElse(0))
                .totalSolved(totalSolved)
<<<<<<< HEAD
                .totalSubmissions(snapshotOpt.map(LeetCodeProgressSnapshot::getTotalSubmissions).orElse(null))
=======
>>>>>>> divya/main
                .contestRating(snapshotOpt.map(LeetCodeProgressSnapshot::getContestRating).orElse(null))
                .targetProblems(target)
                .lastSnapshotDate(snapshotOpt.map(LeetCodeProgressSnapshot::getSnapshotDate).orElse(null))
                .lastSnapshotSource(snapshotOpt.map(LeetCodeProgressSnapshot::getSource).orElse(null))
                .assignedCount(assignedCount)
                .completedCount(completedCount)
                .overdueCount(overdueCount)
                .assignmentCompletionRate(Math.round(completionRate * 10.0) / 10.0)
                .meetingTarget(meetingTarget)
                .needsSupport(needsSupport)
                .build();
    }

    private StudentLeetCodeProfileDto mapToProfileDto(StudentLeetCodeProfile profile) {
        return StudentLeetCodeProfileDto.builder()
                .id(profile.getId())
                .studentId(profile.getStudent().getId())
                .userId(profile.getStudent().getUser().getId())
                .studentName(profile.getStudent().getUser().getName())
                .studentEmail(profile.getStudent().getUser().getEmail())
                .leetcodeUrl(profile.getLeetcodeUrl())
                .leetcodeUsername(profile.getLeetcodeUsername())
                .status(profile.getStatus())
                .staffFeedback(profile.getStaffFeedback())
                .verifiedByName(profile.getVerifiedBy() != null ? profile.getVerifiedBy().getName() : null)
                .verifiedAt(profile.getVerifiedAt())
                .createdAt(profile.getCreatedAt())
                .updatedAt(profile.getUpdatedAt())
                .build();
    }

    private LeetCodeProgressSnapshotDto mapToSnapshotDto(LeetCodeProgressSnapshot current, LeetCodeProgressSnapshot previous) {
        Integer diffEasy = previous != null ? current.getEasySolved() - previous.getEasySolved() : 0;
        Integer diffMedium = previous != null ? current.getMediumSolved() - previous.getMediumSolved() : 0;
        Integer diffHard = previous != null ? current.getHardSolved() - previous.getHardSolved() : 0;
        Integer diffTotal = previous != null ? current.getTotalSolved() - previous.getTotalSolved() : 0;

        return LeetCodeProgressSnapshotDto.builder()
                .id(current.getId())
                .studentId(current.getStudent().getId())
                .studentName(current.getStudent().getUser().getName())
                .easySolved(current.getEasySolved())
                .mediumSolved(current.getMediumSolved())
                .hardSolved(current.getHardSolved())
                .totalSolved(current.getTotalSolved())
<<<<<<< HEAD
                .totalSubmissions(current.getTotalSubmissions())
=======
>>>>>>> divya/main
                .contestRating(current.getContestRating())
                .targetProblems(current.getTargetProblems())
                .source(current.getSource())
                .recordedByName(current.getRecordedBy() != null
                        ? current.getRecordedBy().getName()
                        : "AUTOMATED".equals(current.getSource()) ? "LeetCode sync" : "System")
                .notes(current.getNotes())
                .snapshotDate(current.getSnapshotDate())
                .createdAt(current.getCreatedAt())
                .diffEasy(diffEasy)
                .diffMedium(diffMedium)
                .diffHard(diffHard)
                .diffTotal(diffTotal)
                .build();
    }

    public static String extractLeetCodeUsername(String url) {
        if (url == null) return null;
        Matcher matcher = USERNAME_PATTERN.matcher(url);
        if (matcher.find()) {
            return matcher.group(1);
        }
        return null;
    }
}
