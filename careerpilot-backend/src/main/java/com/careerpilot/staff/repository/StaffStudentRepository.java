package com.careerpilot.staff.repository;

import com.careerpilot.staff.entity.StaffStudent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StaffStudentRepository extends JpaRepository<StaffStudent, Long> {

    List<StaffStudent> findByStaffUser_Id(Long staffUserId);

    List<StaffStudent> findByStudent_Id(Long studentId);

    Optional<StaffStudent> findByStaffUser_IdAndStudent_Id(Long staffUserId, Long studentId);

    boolean existsByStaffUser_IdAndStudent_Id(Long staffUserId, Long studentId);

    void deleteByStaffUser_IdAndStudent_Id(Long staffUserId, Long studentId);

    @Query("SELECT s.student.id FROM StaffStudent s WHERE s.staffUser.id = :staffUserId")
    List<Long> findStudentIdsByStaffUserId(@Param("staffUserId") Long staffUserId);

    long countByStaffUser_Id(Long staffUserId);
}
