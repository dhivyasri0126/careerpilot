package com.careerpilot.leetcode.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.*;
import com.careerpilot.leetcode.entity.AssignmentSubmission;
import com.careerpilot.leetcode.entity.CodingAssignment;
import com.careerpilot.leetcode.entity.StudentAssignment;
import com.careerpilot.leetcode.repository.AssignmentSubmissionRepository;
import com.careerpilot.leetcode.repository.CodingAssignmentRepository;
import com.careerpilot.leetcode.repository.StudentAssignmentRepository;
<<<<<<< HEAD
=======
import com.careerpilot.notification.service.NotificationService;
>>>>>>> divya/main
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
<<<<<<< HEAD
=======
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
>>>>>>> divya/main
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CodingAssignmentService {

    private final CodingAssignmentRepository assignmentRepository;
    private final StudentAssignmentRepository studentAssignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final StaffService staffService;
<<<<<<< HEAD
=======
    private final NotificationService notificationService;

    private static final List<String> ALLOWED_PLATFORMS = List.of("LEETCODE", "GEEKSFORGEEKS", "HACKERRANK", "CUSTOM");
    private static final DateTimeFormatter EMAIL_DATE_FORMAT = DateTimeFormatter
            .ofPattern("yyyy-MM-dd HH:mm 'UTC'")
            .withZone(ZoneOffset.UTC);
>>>>>>> divya/main

    @Transactional
    public CodingAssignmentDto createAssignment(Long staffUserId, boolean isSuperAdmin, CreateCodingAssignmentRequest request) {
        User staffUser = userRepository.findById(staffUserId)
                .orElseThrow(() -> new IllegalArgumentException("Staff user not found"));

<<<<<<< HEAD
        CodingAssignment assignment = CodingAssignment.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .problemUrl(request.getProblemUrl())
=======
        String platform = normalizePlatform(request.getPlatform());
        String assignmentType = "CUSTOM".equals(platform)
                ? "CUSTOM"
                : (request.getAssignmentType() != null && !request.getAssignmentType().isBlank()
                        ? request.getAssignmentType().trim().toUpperCase(Locale.ROOT)
                        : "CODING_PROBLEM");
        validateAssignmentUrl(platform, request.getProblemUrl());

        CodingAssignment assignment = CodingAssignment.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .problemUrl(request.getProblemUrl() != null && !request.getProblemUrl().isBlank()
                        ? request.getProblemUrl().trim()
                        : null)
                .platform(platform)
                .assignmentType(assignmentType)
                .expectedOutcomes(request.getExpectedOutcomes())
>>>>>>> divya/main
                .difficulty(request.getDifficulty().toUpperCase())
                .topic(request.getTopic())
                .targetBatch(request.getTargetBatch())
                .dueDate(request.getDueDate())
                .requiredProblemsCount(request.getRequiredProblemsCount() != null ? request.getRequiredProblemsCount() : 1)
                .notes(request.getNotes())
                .createdBy(staffUser)
                .build();

        CodingAssignment savedAssignment = assignmentRepository.save(assignment);

        // Determine students to assign
        List<Long> targetStudentIds;
        if (request.getStudentIds() != null && !request.getStudentIds().isEmpty()) {
            // Validate staff has access to these students
            for (Long sId : request.getStudentIds()) {
                staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, sId);
            }
            targetStudentIds = request.getStudentIds();
        } else {
            // Assign to all students assigned to this staff member
            targetStudentIds = staffService.getPermittedStudentIds(staffUserId, isSuperAdmin);
            if (request.getTargetBatch() != null && !request.getTargetBatch().isBlank()) {
                List<Student> students = studentRepository.findByIdIn(targetStudentIds);
                targetStudentIds = students.stream()
                        .filter(s -> request.getTargetBatch().equalsIgnoreCase(String.valueOf(s.getGraduationYear())))
                        .map(Student::getId)
                        .collect(Collectors.toList());
            }
        }

        List<Student> targetStudents = studentRepository.findByIdIn(targetStudentIds);
        List<StudentAssignment> studentAssignments = new ArrayList<>();

        for (Student student : targetStudents) {
            StudentAssignment sa = StudentAssignment.builder()
                    .assignment(savedAssignment)
                    .student(student)
                    .status("ASSIGNED")
                    .build();
            studentAssignments.add(sa);
        }

<<<<<<< HEAD
        studentAssignmentRepository.saveAll(studentAssignments);
=======
        List<StudentAssignment> savedLinks = studentAssignmentRepository.saveAll(studentAssignments);

        // Automatically notify each assigned student in background
        for (StudentAssignment sa : savedLinks) {
            User studentUser = sa.getStudent().getUser();
            notificationService.sendTemplateEmailAsync(
                    studentUser,
                    "TASK_ASSIGNED",
                    Map.of(
                            "studentName", studentUser.getName(),
                            "staffName", staffUser.getName(),
                            "title", savedAssignment.getTitle(),
                            "platform", savedAssignment.getPlatform(),
                            "difficulty", savedAssignment.getDifficulty(),
                            "topic", savedAssignment.getTopic(),
                            "dueDate", formatInstant(savedAssignment.getDueDate()),
                            "expectedOutcomes", savedAssignment.getExpectedOutcomes() != null
                                    ? savedAssignment.getExpectedOutcomes()
                                    : "Complete and submit your solution before the deadline."
                    ),
                    "CODING_ASSIGNMENT",
                    savedAssignment.getId(),
                    "TASK_ASSIGNED:" + savedAssignment.getId() + ":" + studentUser.getId()
            );
        }
>>>>>>> divya/main

        return mapToAssignmentDto(savedAssignment);
    }

<<<<<<< HEAD
=======
    @Transactional
    public CodingAssignmentDto updateAssignment(
            Long staffUserId,
            boolean isSuperAdmin,
            Long assignmentId,
            UpdateCodingAssignmentRequest request) {
        CodingAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found with ID: " + assignmentId));

        if (!isSuperAdmin && !assignment.getCreatedBy().getId().equals(staffUserId)) {
            throw new AccessDeniedException("You can only edit assignments you created");
        }

        String platform = request.getPlatform() != null && !request.getPlatform().isBlank()
                ? normalizePlatform(request.getPlatform())
                : assignment.getPlatform();
        validateAssignmentUrl(platform, request.getProblemUrl());

        Instant oldDueDate = assignment.getDueDate();
        Instant newDueDate = request.getDueDate();
        boolean deadlineChanged = !Objects.equals(oldDueDate, newDueDate);

        assignment.setTitle(request.getTitle().trim());
        assignment.setDescription(request.getDescription());
        assignment.setPlatform(platform);
        assignment.setAssignmentType("CUSTOM".equals(platform) ? "CUSTOM" : (
                request.getAssignmentType() != null && !request.getAssignmentType().isBlank()
                        ? request.getAssignmentType().trim().toUpperCase(Locale.ROOT)
                        : assignment.getAssignmentType()));
        assignment.setProblemUrl(request.getProblemUrl() != null && !request.getProblemUrl().isBlank()
                ? request.getProblemUrl().trim()
                : null);
        assignment.setExpectedOutcomes(request.getExpectedOutcomes());
        assignment.setDifficulty(request.getDifficulty().trim().toUpperCase(Locale.ROOT));
        assignment.setTopic(request.getTopic().trim());
        assignment.setTargetBatch(request.getTargetBatch());
        assignment.setDueDate(newDueDate);
        if (request.getRequiredProblemsCount() != null) {
            assignment.setRequiredProblemsCount(request.getRequiredProblemsCount());
        }
        assignment.setNotes(request.getNotes());

        CodingAssignment saved = assignmentRepository.save(assignment);

        if (deadlineChanged) {
            long deadlineStamp = newDueDate != null ? newDueDate.toEpochMilli() : 0L;
            List<StudentAssignment> links = studentAssignmentRepository.findByAssignmentId(saved.getId());
            for (StudentAssignment sa : links) {
                User studentUser = sa.getStudent().getUser();
                notificationService.sendTemplateEmailAsync(
                        studentUser,
                        "TASK_DEADLINE_CHANGED",
                        Map.of(
                                "studentName", studentUser.getName(),
                                "title", saved.getTitle(),
                                "oldDueDate", formatInstant(oldDueDate),
                                "dueDate", formatInstant(newDueDate)
                        ),
                        "CODING_ASSIGNMENT",
                        saved.getId(),
                        "TASK_DEADLINE_CHANGED:" + saved.getId() + ":" + studentUser.getId() + ":" + deadlineStamp
                );
            }
        }

        return mapToAssignmentDto(saved);
    }

    private String normalizePlatform(String platformRaw) {
        if (platformRaw == null || platformRaw.isBlank()) {
            return "LEETCODE";
        }
        String normalized = platformRaw.trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_PLATFORMS.contains(normalized)) {
            throw new IllegalArgumentException("Unsupported platform. Allowed: " + String.join(", ", ALLOWED_PLATFORMS));
        }
        return normalized;
    }

    private void validateAssignmentUrl(String platform, String problemUrl) {
        boolean blank = problemUrl == null || problemUrl.isBlank();
        if ("CUSTOM".equals(platform)) {
            if (!blank && !problemUrl.trim().startsWith("https://")) {
                throw new IllegalArgumentException("Optional custom URL must start with https://");
            }
            return;
        }
        if (blank) {
            throw new IllegalArgumentException("Problem URL is required for platform " + platform);
        }
        String trimmed = problemUrl.trim().toLowerCase(Locale.ROOT);
        boolean valid = switch (platform) {
            case "LEETCODE" -> trimmed.startsWith("https://leetcode.com/") || trimmed.startsWith("https://www.leetcode.com/");
            case "GEEKSFORGEEKS" -> trimmed.startsWith("https://geeksforgeeks.org/")
                    || trimmed.startsWith("https://www.geeksforgeeks.org/")
                    || trimmed.startsWith("https://practice.geeksforgeeks.org/");
            case "HACKERRANK" -> trimmed.startsWith("https://hackerrank.com/") || trimmed.startsWith("https://www.hackerrank.com/");
            default -> false;
        };
        if (!valid) {
            throw new IllegalArgumentException("Problem URL must be a valid HTTPS URL for " + platform);
        }
    }

    private String formatInstant(Instant instant) {
        return instant != null ? EMAIL_DATE_FORMAT.format(instant) : "No deadline";
    }

>>>>>>> divya/main
    @Transactional(readOnly = true)
    public List<CodingAssignmentDto> getAssignments(Long staffUserId, boolean isSuperAdmin) {
        List<CodingAssignment> assignments = isSuperAdmin
                ? assignmentRepository.findAllByOrderByCreatedAtDesc()
                : assignmentRepository.findByCreatedByIdOrderByCreatedAtDesc(staffUserId);

        return assignments.stream()
                .map(this::mapToAssignmentDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CodingAssignmentDto getAssignmentById(Long staffUserId, boolean isSuperAdmin, Long assignmentId) {
        CodingAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found with ID: " + assignmentId));

        return mapToAssignmentDto(assignment);
    }

    @Transactional(readOnly = true)
    public List<StudentAssignmentDto> getAssignmentStudents(Long staffUserId, boolean isSuperAdmin, Long assignmentId) {
        CodingAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found with ID: " + assignmentId));

        List<StudentAssignment> list = studentAssignmentRepository.findByAssignmentId(assignment.getId());

        return list.stream()
                .filter(sa -> isSuperAdmin || staffService.getPermittedStudentIds(staffUserId, false).contains(sa.getStudent().getId()))
                .map(this::mapToStudentAssignmentDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<AssignmentSubmissionDto> getSubmissionsForStaff(
            Long staffUserId,
            boolean isSuperAdmin,
            String reviewStatus,
            Pageable pageable) {

        List<Long> studentIds = staffService.getPermittedStudentIds(staffUserId, isSuperAdmin);
        if (studentIds.isEmpty()) {
            return new PageImpl<>(Collections.emptyList(), pageable, 0);
        }

        List<AssignmentSubmission> allSubmissions = submissionRepository.findByStudentIdInOrderByCreatedAtDesc(studentIds);

        if (reviewStatus != null && !reviewStatus.isBlank()) {
            allSubmissions = allSubmissions.stream()
                    .filter(s -> reviewStatus.equalsIgnoreCase(s.getReviewStatus()))
                    .collect(Collectors.toList());
        }

        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), allSubmissions.size());
        List<AssignmentSubmissionDto> pagedContent = (start <= end)
                ? allSubmissions.subList(start, end).stream().map(this::mapToSubmissionDto).collect(Collectors.toList())
                : Collections.emptyList();

        return new PageImpl<>(pagedContent, pageable, allSubmissions.size());
    }

    @Transactional
    public AssignmentSubmissionDto reviewSubmission(
            Long staffUserId,
            boolean isSuperAdmin,
            Long submissionId,
            ReviewSubmissionRequest request) {

        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found with ID: " + submissionId));

        Long studentId = submission.getStudentAssignment().getStudent().getId();
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);

        User reviewer = userRepository.findById(staffUserId)
                .orElseThrow(() -> new IllegalArgumentException("Staff user not found"));

        String status = request.getReviewStatus().trim().toUpperCase();
        if (!status.equals("APPROVED") && !status.equals("NEEDS_CORRECTION")) {
            throw new IllegalArgumentException("Status must be APPROVED or NEEDS_CORRECTION");
        }

        submission.setReviewStatus(status);
        submission.setReviewFeedback(request.getReviewFeedback());
        submission.setReviewedBy(reviewer);
        submission.setReviewedAt(Instant.now());

        AssignmentSubmission savedSubmission = submissionRepository.save(submission);

        // Update student assignment overall status
        StudentAssignment studentAssignment = submission.getStudentAssignment();
        if ("APPROVED".equalsIgnoreCase(status)) {
            studentAssignment.setStatus("APPROVED");
        } else {
            studentAssignment.setStatus("NEEDS_CORRECTION");
        }
        studentAssignmentRepository.save(studentAssignment);

        return mapToSubmissionDto(savedSubmission);
    }

    private CodingAssignmentDto mapToAssignmentDto(CodingAssignment assignment) {
        List<StudentAssignment> studentAssignments = studentAssignmentRepository.findByAssignmentId(assignment.getId());
        long assignedCount = studentAssignments.size();
        long completedCount = studentAssignments.stream().filter(sa -> "APPROVED".equalsIgnoreCase(sa.getStatus())).count();
        long pendingReviewCount = studentAssignments.stream().filter(sa -> "SUBMITTED".equalsIgnoreCase(sa.getStatus())).count();
<<<<<<< HEAD
=======
        Instant now = Instant.now();
        long overdueCount = studentAssignments.stream()
                .filter(sa -> assignment.getDueDate() != null
                        && assignment.getDueDate().isBefore(now)
                        && ("ASSIGNED".equalsIgnoreCase(sa.getStatus())
                                || "IN_PROGRESS".equalsIgnoreCase(sa.getStatus())
                                || "OVERDUE".equalsIgnoreCase(sa.getStatus())
                                || "NEEDS_CORRECTION".equalsIgnoreCase(sa.getStatus())))
                .count();
>>>>>>> divya/main

        return CodingAssignmentDto.builder()
                .id(assignment.getId())
                .title(assignment.getTitle())
                .description(assignment.getDescription())
                .problemUrl(assignment.getProblemUrl())
<<<<<<< HEAD
=======
                .platform(assignment.getPlatform())
                .assignmentType(assignment.getAssignmentType())
                .expectedOutcomes(assignment.getExpectedOutcomes())
>>>>>>> divya/main
                .difficulty(assignment.getDifficulty())
                .topic(assignment.getTopic())
                .targetBatch(assignment.getTargetBatch())
                .dueDate(assignment.getDueDate())
                .requiredProblemsCount(assignment.getRequiredProblemsCount())
                .notes(assignment.getNotes())
                .createdByUserId(assignment.getCreatedBy().getId())
                .createdByName(assignment.getCreatedBy().getName())
                .createdAt(assignment.getCreatedAt())
                .updatedAt(assignment.getUpdatedAt())
                .assignedCount(assignedCount)
                .completedCount(completedCount)
                .pendingReviewCount(pendingReviewCount)
<<<<<<< HEAD
=======
                .overdueCount(overdueCount)
>>>>>>> divya/main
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
