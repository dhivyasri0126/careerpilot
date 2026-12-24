package com.careerpilot.leetcode.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.LeetCodeProfileSubmissionRequest;
import com.careerpilot.leetcode.entity.StudentLeetCodeProfile;
import com.careerpilot.leetcode.repository.AssignmentSubmissionRepository;
import com.careerpilot.leetcode.repository.LeetCodeProgressSnapshotRepository;
import com.careerpilot.leetcode.repository.StudentAssignmentRepository;
import com.careerpilot.leetcode.repository.StudentLeetCodeProfileRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentLeetCodeServiceTest {

    @Mock
    private StudentLeetCodeProfileRepository profileRepository;

    @Mock
    private LeetCodeProgressSnapshotRepository snapshotRepository;

    @Mock
    private StudentAssignmentRepository studentAssignmentRepository;

    @Mock
    private AssignmentSubmissionRepository submissionRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private StudentLeetCodeService studentLeetCodeService;

    @Test
    void submitOrUpdateProfile_resetsVerificationWhenTheAccountChanges() {
        User studentUser = User.builder().id(10L).name("Jane Doe").email("jane@example.com").build();
        User staffUser = User.builder().id(20L).name("Staff").build();
        Student student = Student.builder().id(2L).user(studentUser).build();
        StudentLeetCodeProfile existingProfile = StudentLeetCodeProfile.builder()
                .id(5L)
                .student(student)
                .leetcodeUrl("https://leetcode.com/u/oldhandle/")
                .leetcodeUsername("oldhandle")
                .status("VERIFIED")
                .verifiedBy(staffUser)
                .verifiedAt(Instant.now())
                .staffFeedback("Verified account")
                .build();

        when(studentRepository.findByUserId(10L)).thenReturn(Optional.of(student));
        when(profileRepository.findByStudentId(2L)).thenReturn(Optional.of(existingProfile));
        when(profileRepository.save(any(StudentLeetCodeProfile.class))).thenAnswer(invocation -> invocation.getArgument(0));

        studentLeetCodeService.submitOrUpdateProfile(
                10L,
                LeetCodeProfileSubmissionRequest.builder()
                        .leetcodeUrl("https://leetcode.com/u/newhandle/")
                        .build());

        assertEquals("newhandle", existingProfile.getLeetcodeUsername());
        assertEquals("SUBMITTED", existingProfile.getStatus());
        assertNull(existingProfile.getVerifiedBy());
        assertNull(existingProfile.getVerifiedAt());
        assertNull(existingProfile.getStaffFeedback());
        verify(profileRepository).save(existingProfile);
    }
}
