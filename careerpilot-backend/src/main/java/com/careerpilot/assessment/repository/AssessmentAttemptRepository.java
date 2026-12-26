package com.careerpilot.assessment.repository;

import com.careerpilot.assessment.entity.AssessmentAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssessmentAttemptRepository extends JpaRepository<AssessmentAttempt, Long> {
    Optional<AssessmentAttempt> findByAssessmentIdAndStudentId(Long assessmentId, Long studentId);
    List<AssessmentAttempt> findByAssessmentIdOrderByUpdatedAtDesc(Long assessmentId);
    List<AssessmentAttempt> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<AssessmentAttempt> findByStudentIdIn(List<Long> studentIds);
}
