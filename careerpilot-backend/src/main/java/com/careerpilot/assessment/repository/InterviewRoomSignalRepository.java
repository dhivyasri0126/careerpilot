package com.careerpilot.assessment.repository;

import com.careerpilot.assessment.entity.InterviewRoomSignal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterviewRoomSignalRepository extends JpaRepository<InterviewRoomSignal, Long> {
    List<InterviewRoomSignal> findTop100ByAttemptIdAndIdGreaterThanOrderByIdAsc(Long attemptId, Long afterId);
}
