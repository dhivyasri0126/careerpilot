package com.careerpilot.assessment.repository;

import com.careerpilot.assessment.entity.ProctoringEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProctoringEventRepository extends JpaRepository<ProctoringEvent, Long> {
    List<ProctoringEvent> findByAttemptIdOrderByOccurredAtDesc(Long attemptId);
}
