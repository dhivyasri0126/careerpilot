package com.careerpilot.leetcode.repository;

import com.careerpilot.leetcode.entity.LeetCodeActivitySubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

@Repository
public interface LeetCodeActivitySubmissionRepository extends JpaRepository<LeetCodeActivitySubmission, Long> {

    List<LeetCodeActivitySubmission> findByStudent_IdAndExternalSubmissionIdIn(
            Long studentId,
            Collection<String> submissionIds);

    List<LeetCodeActivitySubmission> findByStudent_IdAndSubmittedAtAfterOrderBySubmittedAtDesc(
            Long studentId,
            Instant submittedAt);

    void deleteByStudent_IdAndSubmittedAtBefore(Long studentId, Instant submittedAt);
}
