package com.careerpilot.leetcode.repository;

import com.careerpilot.leetcode.entity.StudentLeetCodeProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.Optional;

@Repository
public interface StudentLeetCodeProfileRepository extends JpaRepository<StudentLeetCodeProfile, Long> {

    Optional<StudentLeetCodeProfile> findByStudentId(Long studentId);

    Optional<StudentLeetCodeProfile> findByStudent_User_Id(Long userId);

    @Query("select profile.leetcodeUsername from StudentLeetCodeProfile profile where profile.student.user.id = :userId")
    Optional<String> findLeetcodeUsernameByStudentUserId(@Param("userId") Long userId);

    long countByStudentIdIn(Collection<Long> studentIds);

    long countByStudentIdInAndStatus(Collection<Long> studentIds, String status);

    long countByStatus(String status);
}
