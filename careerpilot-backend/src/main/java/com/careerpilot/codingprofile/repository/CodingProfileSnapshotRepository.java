package com.careerpilot.codingprofile.repository;

import com.careerpilot.codingprofile.entity.CodingProfileSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CodingProfileSnapshotRepository extends JpaRepository<CodingProfileSnapshot, Long> {
    List<CodingProfileSnapshot> findByStudentIdAndPlatformOrderBySnapshotDateDesc(Long studentId, String platform);
    Optional<CodingProfileSnapshot> findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(Long studentId, String platform);
    List<CodingProfileSnapshot> findByStudentIdOrderBySnapshotDateDesc(Long studentId);
}
