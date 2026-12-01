package com.careerpilot.leetcode.repository;

import com.careerpilot.leetcode.entity.LeetCodeProgressSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface LeetCodeProgressSnapshotRepository extends JpaRepository<LeetCodeProgressSnapshot, Long> {

    List<LeetCodeProgressSnapshot> findByStudentIdOrderBySnapshotDateDesc(Long studentId);

    Optional<LeetCodeProgressSnapshot> findFirstByStudentIdOrderBySnapshotDateDesc(Long studentId);

    List<LeetCodeProgressSnapshot> findByStudentIdAndSnapshotDateAfterOrderBySnapshotDateAsc(Long studentId, Instant after);

    List<LeetCodeProgressSnapshot> findByStudentIdInOrderBySnapshotDateDesc(Collection<Long> studentIds);
}
