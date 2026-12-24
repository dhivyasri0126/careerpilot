package com.careerpilot.learning.repository;

import com.careerpilot.learning.entity.MaterialAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaterialAssignmentRepository extends JpaRepository<MaterialAssignment, Long> {
    List<MaterialAssignment> findByStudentIdOrderByAssignedAtDesc(Long studentId);
    List<MaterialAssignment> findByResourceId(Long resourceId);
    boolean existsByResourceIdAndStudentId(Long resourceId, Long studentId);
}
