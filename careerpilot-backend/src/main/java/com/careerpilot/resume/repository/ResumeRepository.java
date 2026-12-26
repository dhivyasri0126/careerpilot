package com.careerpilot.resume.repository;

import com.careerpilot.resume.entity.Resume;
<<<<<<< HEAD
import org.springframework.data.jpa.repository.JpaRepository;
=======
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
>>>>>>> divya/main
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    Optional<Resume> findFirstByStudentIdOrderByCreatedAtDesc(Long studentId);
<<<<<<< HEAD
=======

    @Query("""
            SELECT resume FROM Resume resume
            WHERE resume.student.id = :studentId
              AND resume.extractedTextStatus = 'COMPLETED'
              AND resume.extractedText IS NOT NULL
              AND LENGTH(TRIM(resume.extractedText)) > 0
            ORDER BY resume.createdAt DESC
            """)
    List<Resume> findLatestReadableByStudentId(@Param("studentId") Long studentId, Pageable pageable);
>>>>>>> divya/main
}
