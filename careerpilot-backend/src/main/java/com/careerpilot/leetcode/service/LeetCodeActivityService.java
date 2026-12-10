package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodeSubmissionActivityDto;
import com.careerpilot.leetcode.entity.LeetCodeActivitySubmission;
import com.careerpilot.leetcode.repository.LeetCodeActivitySubmissionRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class LeetCodeActivityService {

    private static final Duration RETENTION = Duration.ofDays(30);
    private static final Duration CHART_WINDOW = Duration.ofDays(15);

    private final LeetCodeActivitySubmissionRepository activityRepository;
    private final StudentRepository studentRepository;

    @Transactional
    public void recordRecentSubmissions(Long studentId, List<LeetCodeSubmissionActivityDto> submissions) {
        Instant retentionCutoff = Instant.now().minus(RETENTION);
        activityRepository.deleteByStudent_IdAndSubmittedAtBefore(studentId, retentionCutoff);

        if (submissions.isEmpty()) {
            return;
        }

        List<String> submissionIds = submissions.stream()
                .map(LeetCodeSubmissionActivityDto::submissionId)
                .distinct()
                .toList();
        Set<String> existingIds = new HashSet<>(activityRepository
                .findByStudent_IdAndExternalSubmissionIdIn(studentId, submissionIds)
                .stream()
                .map(LeetCodeActivitySubmission::getExternalSubmissionId)
                .toList());

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));
        Set<String> processedIds = new HashSet<>();
        List<LeetCodeActivitySubmission> newSubmissions = new ArrayList<>();

        for (LeetCodeSubmissionActivityDto submission : submissions) {
            if (submission.submittedAt().isBefore(retentionCutoff)
                    || !processedIds.add(submission.submissionId())
                    || existingIds.contains(submission.submissionId())) {
                continue;
            }

            newSubmissions.add(LeetCodeActivitySubmission.builder()
                    .student(student)
                    .externalSubmissionId(submission.submissionId())
                    .title(submission.title())
                    .titleSlug(submission.titleSlug())
                    .difficulty(submission.difficulty())
                    .status(submission.status())
                    .language(submission.language())
                    .submittedAt(submission.submittedAt())
                    .build());
        }

        activityRepository.saveAll(newSubmissions);
    }

    @Transactional(readOnly = true)
    public List<LeetCodeSubmissionActivityDto> getRecentActivity(Long studentId) {
        Instant from = Instant.now().minus(CHART_WINDOW);
        return activityRepository.findByStudent_IdAndSubmittedAtAfterOrderBySubmittedAtDesc(studentId, from)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private LeetCodeSubmissionActivityDto toDto(LeetCodeActivitySubmission submission) {
        return new LeetCodeSubmissionActivityDto(
                submission.getExternalSubmissionId(),
                submission.getTitle(),
                submission.getTitleSlug(),
                submission.getDifficulty(),
                submission.getStatus(),
                submission.getLanguage(),
                submission.getSubmittedAt());
    }
}
