package com.careerpilot.learning.repository;

import com.careerpilot.learning.entity.StudentMaterialProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentMaterialProgressRepository extends JpaRepository<StudentMaterialProgress, Long> {
    Optional<StudentMaterialProgress> findByStudentIdAndResourceId(Long studentId, Long resourceId);
    List<StudentMaterialProgress> findByStudentId(Long studentId);
    List<StudentMaterialProgress> findByResourceId(Long resourceId);
    List<StudentMaterialProgress> findByStudentIdIn(List<Long> studentIds);
}
