package com.careerpilot.assessment.repository;

import com.careerpilot.assessment.entity.CodingQuestionTestCase;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CodingQuestionTestCaseRepository extends JpaRepository<CodingQuestionTestCase, Long> {
    List<CodingQuestionTestCase> findByQuestionIdOrderBySequenceNoAscIdAsc(Long questionId);
    List<CodingQuestionTestCase> findByQuestionIdAndSampleTrueOrderBySequenceNoAscIdAsc(Long questionId);
}
