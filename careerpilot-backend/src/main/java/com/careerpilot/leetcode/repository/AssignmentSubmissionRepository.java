package com.careerpilot.leetcode.repository;

import com.careerpilot.leetcode.entity.AssignmentSubmission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {

    List<AssignmentSubmission> findByStudentAssignmentStudentIdOrderByCompletedAtDesc(Long studentId);

    List<AssignmentSubmission> findByStudentAssignment_Student_User_IdOrderByCompletedAtDesc(Long userId);

    @Query("SELECT sub FROM AssignmentSubmission sub WHERE sub.studentAssignment.student.id IN :studentIds ORDER BY sub.createdAt DESC")
    List<AssignmentSubmission> findByStudentIdInOrderByCreatedAtDesc(@Param("studentIds") Collection<Long> studentIds);

    @Query("SELECT sub FROM AssignmentSubmission sub WHERE sub.studentAssignment.student.id IN :studentIds ORDER BY sub.createdAt DESC")
    Page<AssignmentSubmission> findByStudentIdInPaged(@Param("studentIds") Collection<Long> studentIds, Pageable pageable);

    @Query("SELECT COUNT(sub) FROM AssignmentSubmission sub WHERE sub.studentAssignment.student.id IN :studentIds AND sub.reviewStatus = :status")
    long countByStudentIdsAndReviewStatus(@Param("studentIds") Collection<Long> studentIds, @Param("status") String status);
}
