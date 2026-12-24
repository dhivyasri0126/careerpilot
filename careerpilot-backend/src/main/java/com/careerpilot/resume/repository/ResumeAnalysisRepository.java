package com.careerpilot.resume.repository;

import com.careerpilot.resume.entity.ResumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {
    Optional<ResumeAnalysis> findByResumeId(Long resumeId);
    List<ResumeAnalysis> findByResume_StudentIdOrderByUpdatedAtDesc(Long studentId);
}
