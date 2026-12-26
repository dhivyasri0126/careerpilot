package com.careerpilot.assessment.repository;

import com.careerpilot.assessment.entity.AssessmentAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssessmentAssignmentRepository extends JpaRepository<AssessmentAssignment, Long> {
    List<AssessmentAssignment> findByStudentIdOrderByAssignedAtDesc(Long studentId);
    List<AssessmentAssignment> findByAssessmentId(Long assessmentId);
    boolean existsByAssessmentIdAndStudentId(Long assessmentId, Long studentId);
}
