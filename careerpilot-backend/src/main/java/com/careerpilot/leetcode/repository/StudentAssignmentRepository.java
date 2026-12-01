package com.careerpilot.leetcode.repository;

import com.careerpilot.leetcode.entity.StudentAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentAssignmentRepository extends JpaRepository<StudentAssignment, Long> {

    Optional<StudentAssignment> findByAssignmentIdAndStudentId(Long assignmentId, Long studentId);

    List<StudentAssignment> findByStudentIdOrderByAssignedAtDesc(Long studentId);

    List<StudentAssignment> findByStudent_User_IdOrderByAssignedAtDesc(Long userId);

    List<StudentAssignment> findByStudentIdInOrderByAssignedAtDesc(Collection<Long> studentIds);

    List<StudentAssignment> findByAssignmentId(Long assignmentId);

    long countByStudentIdIn(Collection<Long> studentIds);

    long countByStudentIdInAndStatus(Collection<Long> studentIds, String status);

    @Query("SELECT sa FROM StudentAssignment sa WHERE sa.student.id IN :studentIds AND sa.assignment.dueDate < CURRENT_TIMESTAMP AND sa.status IN ('ASSIGNED', 'IN_PROGRESS')")
    List<StudentAssignment> findOverdueAssignmentsForStudents(@Param("studentIds") Collection<Long> studentIds);
}
