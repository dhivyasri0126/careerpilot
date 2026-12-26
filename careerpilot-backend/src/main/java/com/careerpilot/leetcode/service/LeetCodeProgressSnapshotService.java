package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodeProgressSnapshotDto;
import com.careerpilot.leetcode.dto.LeetCodePublicProfileStats;
import com.careerpilot.leetcode.entity.LeetCodeProgressSnapshot;
import com.careerpilot.leetcode.repository.LeetCodeProgressSnapshotRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LeetCodeProgressSnapshotService {

    private final StudentRepository studentRepository;
    private final LeetCodeProgressSnapshotRepository snapshotRepository;

    @Transactional
    public LeetCodeProgressSnapshotDto recordPublicProfileSync(Long userId, LeetCodePublicProfileStats stats) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found for user ID: " + userId));
        Optional<LeetCodeProgressSnapshot> previous = snapshotRepository
                .findFirstByStudentIdOrderBySnapshotDateDesc(student.getId());
        int targetProblems = previous.isPresent() && previous.get().getTargetProblems() != null
                ? previous.get().getTargetProblems()
                : 0;

        LeetCodeProgressSnapshot snapshot = LeetCodeProgressSnapshot.builder()
                .student(student)
                .easySolved(stats.easySolved())
                .mediumSolved(stats.mediumSolved())
                .hardSolved(stats.hardSolved())
                .totalSolved(stats.totalSolved())
<<<<<<< HEAD
                .totalSubmissions(stats.totalSubmissions())
=======
>>>>>>> divya/main
                .contestRating(stats.contestRating())
                .targetProblems(targetProblems)
                .source("AUTOMATED")
                .notes("Synced from the public LeetCode profile.")
                .snapshotDate(Instant.now())
                .build();

        LeetCodeProgressSnapshot saved = snapshotRepository.save(snapshot);
        LeetCodeProgressSnapshot old = previous.orElse(null);

        return LeetCodeProgressSnapshotDto.builder()
                .id(saved.getId())
                .studentId(student.getId())
                .studentName(student.getUser().getName())
                .easySolved(saved.getEasySolved())
                .mediumSolved(saved.getMediumSolved())
                .hardSolved(saved.getHardSolved())
                .totalSolved(saved.getTotalSolved())
<<<<<<< HEAD
                .totalSubmissions(saved.getTotalSubmissions())
=======
>>>>>>> divya/main
                .contestRating(saved.getContestRating())
                .targetProblems(saved.getTargetProblems())
                .source(saved.getSource())
                .recordedByName("LeetCode sync")
                .notes(saved.getNotes())
                .snapshotDate(saved.getSnapshotDate())
                .createdAt(saved.getCreatedAt())
                .diffEasy(difference(saved.getEasySolved(), old == null ? null : old.getEasySolved()))
                .diffMedium(difference(saved.getMediumSolved(), old == null ? null : old.getMediumSolved()))
                .diffHard(difference(saved.getHardSolved(), old == null ? null : old.getHardSolved()))
                .diffTotal(difference(saved.getTotalSolved(), old == null ? null : old.getTotalSolved()))
                .build();
    }

    private int difference(Integer current, Integer previous) {
        return previous == null ? 0 : current - previous;
    }
}
