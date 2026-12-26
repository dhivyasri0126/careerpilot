package com.careerpilot.codingprofile.repository;

import com.careerpilot.codingprofile.entity.StudentCodingProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentCodingProfileRepository extends JpaRepository<StudentCodingProfile, Long> {
    List<StudentCodingProfile> findByStudentIdOrderByPlatformAsc(Long studentId);
    Optional<StudentCodingProfile> findByStudentIdAndPlatform(Long studentId, String platform);
    List<StudentCodingProfile> findByStudentIdInOrderByPlatformAsc(List<Long> studentIds);
    List<StudentCodingProfile> findByPlatformIn(List<String> platforms);
}
