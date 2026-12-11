package com.careerpilot.staff.service;

import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.auth.entity.User;
import com.careerpilot.leetcode.dto.CreateProgressSnapshotRequest;
import com.careerpilot.leetcode.dto.LeetCodeProgressSnapshotDto;
import com.careerpilot.leetcode.entity.LeetCodeProgressSnapshot;
import com.careerpilot.leetcode.repository.*;
import com.careerpilot.leetcode.service.LeetCodeActivityService;
import com.careerpilot.leetcode.service.LeetCodeProgressSyncService;
import com.careerpilot.staff.repository.StaffStudentRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;

class StaffServiceLeetCodeTest {

    private final StaffStudentRepository staffStudentRepository = mock(StaffStudentRepository.class);
    private final StudentRepository studentRepository = mock(StudentRepository.class);
    private final UserRepository userRepository = mock(UserRepository.class);
    private final StudentLeetCodeProfileRepository profileRepository = mock(StudentLeetCodeProfileRepository.class);
    private final LeetCodeProgressSnapshotRepository snapshotRepository = mock(LeetCodeProgressSnapshotRepository.class);
    private final StudentAssignmentRepository studentAssignmentRepository = mock(StudentAssignmentRepository.class);
    private final AssignmentSubmissionRepository submissionRepository = mock(AssignmentSubmissionRepository.class);
    private final LeetCodeProgressSyncService syncService = mock(LeetCodeProgressSyncService.class);
    private final LeetCodeActivityService activityService = mock(LeetCodeActivityService.class);
    private final StaffService staffService = new StaffService(
            staffStudentRepository,
            studentRepository,
            userRepository,
            profileRepository,
            snapshotRepository,
            studentAssignmentRepository,
            submissionRepository,
            syncService,
            activityService);

    @Test
    void refreshStudentLeetCodeProgress_rejectsUnassignedStudentsBeforeSync() {
        when(staffStudentRepository.existsByStaffUser_IdAndStudent_Id(5L, 2L)).thenReturn(false);

        assertThrows(
                AccessDeniedException.class,
                () -> staffService.refreshStudentLeetCodeProgress(5L, false, 2L));

        verifyNoInteractions(studentRepository, syncService);
    }

    @Test
    void refreshStudentLeetCodeProgress_usesTheStudentsRegisteredUserId() {
        Student student = Student.builder()
                .id(2L)
                .user(com.careerpilot.auth.entity.User.builder().id(10L).build())
                .build();
        when(studentRepository.findById(2L)).thenReturn(Optional.of(student));

        staffService.refreshStudentLeetCodeProgress(5L, true, 2L);

        verify(syncService).syncStudentProgressForStaff(10L, 2L);
    }

    @Test
    void recordProgressSnapshot_preservesTheLatestAutomatedSubmissionCount() {
        User studentUser = User.builder().id(10L).name("Jane").build();
        User staffUser = User.builder().id(5L).name("Staff").build();
        Student student = Student.builder().id(2L).user(studentUser).build();
        LeetCodeProgressSnapshot previous = LeetCodeProgressSnapshot.builder()
                .student(student)
                .totalSubmissions(120)
                .build();
        when(studentRepository.findById(2L)).thenReturn(Optional.of(student));
        when(userRepository.findById(5L)).thenReturn(Optional.of(staffUser));
        when(snapshotRepository.findFirstByStudentIdOrderBySnapshotDateDesc(2L))
                .thenReturn(Optional.of(previous));
        when(snapshotRepository.save(any(LeetCodeProgressSnapshot.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        LeetCodeProgressSnapshotDto result = staffService.recordProgressSnapshot(
                5L,
                true,
                2L,
                CreateProgressSnapshotRequest.builder()
                        .easySolved(10)
                        .mediumSolved(5)
                        .hardSolved(2)
                        .build());

        assertEquals(120, result.getTotalSubmissions());
    }
}
