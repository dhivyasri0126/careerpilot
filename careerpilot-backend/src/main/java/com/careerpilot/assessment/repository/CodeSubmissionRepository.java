package com.careerpilot.assessment.repository;

import com.careerpilot.assessment.entity.CodeSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CodeSubmissionRepository extends JpaRepository<CodeSubmission, Long> {
    List<CodeSubmission> findTop20ByAssessmentIdAndQuestionIdAndStudentIdOrderByCreatedAtDesc(
            Long assessmentId, Long questionId, Long studentId);
    List<CodeSubmission> findTop20ByAssessmentIdAndStudentIdOrderByCreatedAtDesc(Long assessmentId, Long studentId);
}
