package com.careerpilot.leetcode.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.*;
import com.careerpilot.leetcode.entity.AssignmentSubmission;
import com.careerpilot.leetcode.entity.LeetCodeProgressSnapshot;
import com.careerpilot.leetcode.entity.StudentAssignment;
import com.careerpilot.leetcode.entity.StudentLeetCodeProfile;
import com.careerpilot.leetcode.repository.AssignmentSubmissionRepository;
import com.careerpilot.leetcode.repository.LeetCodeProgressSnapshotRepository;
import com.careerpilot.leetcode.repository.StudentAssignmentRepository;
import com.careerpilot.leetcode.repository.StudentLeetCodeProfileRepository;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class StudentLeetCodeService {

    private final StudentLeetCodeProfileRepository profileRepository;
    private final LeetCodeProgressSnapshotRepository snapshotRepository;
    private final StudentAssignmentRepository studentAssignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public StudentLeetCodeProfileDto getMyProfile(Long userId) {
        Student student = getOrCreateStudent(userId);

        Optional<StudentLeetCodeProfile> profileOpt = profileRepository.findByStudentId(student.getId());
        if (profileOpt.isEmpty()) {
            return StudentLeetCodeProfileDto.builder()
                    .studentId(student.getId())
                    .userId(userId)
                    .studentName(student.getUser().getName())
                    .studentEmail(student.getUser().getEmail())
                    .status("NOT_SUBMITTED")
                    .build();
        }

        return mapToProfileDto(profileOpt.get());
    }

    @Transactional
    public StudentLeetCodeProfileDto submitOrUpdateProfile(Long userId, LeetCodeProfileSubmissionRequest request) {
        Student student = getOrCreateStudent(userId);

        String username = StaffService.extractLeetCodeUsername(request.getLeetcodeUrl());
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Could not extract username from LeetCode URL: " + request.getLeetcodeUrl());
        }

        StudentLeetCodeProfile profile = profileRepository.findByStudentId(student.getId())
                .orElseGet(() -> StudentLeetCodeProfile.builder()
                        .student(student)
                        .build());

        boolean profileChanged = profile.getLeetcodeUsername() == null
                || !profile.getLeetcodeUsername().equalsIgnoreCase(username);
        profile.setLeetcodeUrl(request.getLeetcodeUrl().trim());
        profile.setLeetcodeUsername(username);
        if (profileChanged || profile.getStatus() == null
                || "NOT_SUBMITTED".equalsIgnoreCase(profile.getStatus())
                || "NEEDS_CORRECTION".equalsIgnoreCase(profile.getStatus())) {
            profile.setStatus("SUBMITTED");
            profile.setVerifiedBy(null);
            profile.setVerifiedAt(null);
        }
        profile.setStaffFeedback(null);

        StudentLeetCodeProfile saved = profileRepository.save(profile);
        return mapToProfileDto(saved);
    }

    @Transactional(readOnly = true)
    public List<LeetCodeProgressSnapshotDto> getMySnapshots(Long userId) {
        Student student = getOrCreateStudent(userId);
        List<LeetCodeProgressSnapshot> list = snapshotRepository.findByStudentIdOrderBySnapshotDateDesc(student.getId());

        List<LeetCodeProgressSnapshotDto> dtos = new ArrayList<>();
        for (int i = 0; i < list.size(); i++) {
            LeetCodeProgressSnapshot current = list.get(i);
            LeetCodeProgressSnapshot previous = (i + 1 < list.size()) ? list.get(i + 1) : null;
            dtos.add(mapToSnapshotDto(current, previous));
        }

        return dtos;
    }

    @Transactional(readOnly = true)
    public List<StudentAssignmentDto> getMyAssignments(Long userId) {
        Student student = getOrCreateStudent(userId);
        List<StudentAssignment> list = studentAssignmentRepository.findByStudentIdOrderByAssignedAtDesc(student.getId());

        Instant now = Instant.now();
        for (StudentAssignment sa : list) {
            if (("ASSIGNED".equalsIgnoreCase(sa.getStatus()) || "IN_PROGRESS".equalsIgnoreCase(sa.getStatus()))
                    && sa.getAssignment().getDueDate() != null
                    && sa.getAssignment().getDueDate().isBefore(now)) {
                sa.setStatus("OVERDUE");
            }
        }

        return list.stream()
                .map(this::mapToStudentAssignmentDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public AssignmentSubmissionDto submitAssignment(Long userId, Long studentAssignmentId, CreateSubmissionRequest request) {
        Student student = getOrCreateStudent(userId);

        StudentAssignment sa = studentAssignmentRepository.findById(studentAssignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Assignment task not found with ID: " + studentAssignmentId));

        if (!sa.getStudent().getId().equals(student.getId())) {
            throw new AccessDeniedException("You are not authorized to submit for this assignment");
        }

<<<<<<< HEAD
        AssignmentSubmission submission = AssignmentSubmission.builder()
                .studentAssignment(sa)
                .submissionUrl(request.getSubmissionUrl().trim())
=======
        String submissionUrl = request.getSubmissionUrl() != null && !request.getSubmissionUrl().isBlank()
                ? request.getSubmissionUrl().trim()
                : null;
        String solutionText = request.getSolutionText() != null && !request.getSolutionText().isBlank()
                ? request.getSolutionText().trim()
                : null;

        if (submissionUrl == null && solutionText == null) {
            throw new IllegalArgumentException("Provide either a submission HTTPS link or your solution text/code.");
        }
        if (submissionUrl != null && !submissionUrl.startsWith("https://")) {
            throw new IllegalArgumentException("Submission URL must be a valid HTTPS URL.");
        }

        AssignmentSubmission submission = AssignmentSubmission.builder()
                .studentAssignment(sa)
                .submissionUrl(submissionUrl)
                .solutionText(solutionText)
>>>>>>> divya/main
                .notesOrEvidence(request.getNotesOrEvidence())
                .completedAt(Instant.now())
                .reviewStatus("PENDING")
                .build();

        AssignmentSubmission savedSubmission = submissionRepository.save(submission);

        sa.setStatus("SUBMITTED");
        studentAssignmentRepository.save(sa);

        return mapToSubmissionDto(savedSubmission);
    }

    @Transactional(readOnly = true)
    public List<AssignmentSubmissionDto> getMySubmissions(Long userId) {
        Student student = getOrCreateStudent(userId);
        List<AssignmentSubmission> submissions = submissionRepository.findByStudentAssignmentStudentIdOrderByCompletedAtDesc(student.getId());

        return submissions.stream()
                .map(this::mapToSubmissionDto)
                .collect(Collectors.toList());
    }

    private Student getOrCreateStudent(Long userId) {
        return studentRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
                    Student newStudent = Student.builder().user(user).build();
                    return studentRepository.save(newStudent);
                });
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

    private StudentAssignmentDto mapToStudentAssignmentDto(StudentAssignment sa) {
        List<AssignmentSubmission> submissions = submissionRepository.findByStudentAssignmentStudentIdOrderByCompletedAtDesc(sa.getStudent().getId())
                .stream()
                .filter(sub -> sub.getStudentAssignment().getId().equals(sa.getId()))
                .toList();

        AssignmentSubmission latest = submissions.isEmpty() ? null : submissions.get(0);

        return StudentAssignmentDto.builder()
                .id(sa.getId())
                .assignmentId(sa.getAssignment().getId())
                .title(sa.getAssignment().getTitle())
                .description(sa.getAssignment().getDescription())
                .problemUrl(sa.getAssignment().getProblemUrl())
<<<<<<< HEAD
=======
                .platform(sa.getAssignment().getPlatform())
                .assignmentType(sa.getAssignment().getAssignmentType())
                .expectedOutcomes(sa.getAssignment().getExpectedOutcomes())
>>>>>>> divya/main
                .difficulty(sa.getAssignment().getDifficulty())
                .topic(sa.getAssignment().getTopic())
                .dueDate(sa.getAssignment().getDueDate())
                .requiredProblemsCount(sa.getAssignment().getRequiredProblemsCount())
                .notes(sa.getAssignment().getNotes())
                .studentId(sa.getStudent().getId())
                .studentName(sa.getStudent().getUser().getName())
                .studentEmail(sa.getStudent().getUser().getEmail())
                .status(sa.getStatus())
                .assignedAt(sa.getAssignedAt())
                .updatedAt(sa.getUpdatedAt())
                .latestSubmissionId(latest != null ? latest.getId() : null)
                .latestSubmissionUrl(latest != null ? latest.getSubmissionUrl() : null)
<<<<<<< HEAD
=======
                .latestSolutionText(latest != null ? latest.getSolutionText() : null)
>>>>>>> divya/main
                .latestNotesOrEvidence(latest != null ? latest.getNotesOrEvidence() : null)
                .latestReviewStatus(latest != null ? latest.getReviewStatus() : null)
                .latestReviewFeedback(latest != null ? latest.getReviewFeedback() : null)
                .latestCompletedAt(latest != null ? latest.getCompletedAt() : null)
                .build();
    }

    private AssignmentSubmissionDto mapToSubmissionDto(AssignmentSubmission sub) {
        return AssignmentSubmissionDto.builder()
                .id(sub.getId())
                .studentAssignmentId(sub.getStudentAssignment().getId())
                .assignmentId(sub.getStudentAssignment().getAssignment().getId())
                .assignmentTitle(sub.getStudentAssignment().getAssignment().getTitle())
<<<<<<< HEAD
=======
                .platform(sub.getStudentAssignment().getAssignment().getPlatform())
>>>>>>> divya/main
                .difficulty(sub.getStudentAssignment().getAssignment().getDifficulty())
                .topic(sub.getStudentAssignment().getAssignment().getTopic())
                .studentId(sub.getStudentAssignment().getStudent().getId())
                .studentName(sub.getStudentAssignment().getStudent().getUser().getName())
                .studentEmail(sub.getStudentAssignment().getStudent().getUser().getEmail())
                .submissionUrl(sub.getSubmissionUrl())
<<<<<<< HEAD
=======
                .solutionText(sub.getSolutionText())
>>>>>>> divya/main
                .notesOrEvidence(sub.getNotesOrEvidence())
                .completedAt(sub.getCompletedAt())
                .reviewStatus(sub.getReviewStatus())
                .reviewFeedback(sub.getReviewFeedback())
                .reviewedByName(sub.getReviewedBy() != null ? sub.getReviewedBy().getName() : null)
                .reviewedAt(sub.getReviewedAt())
                .createdAt(sub.getCreatedAt())
                .build();
    }
}
