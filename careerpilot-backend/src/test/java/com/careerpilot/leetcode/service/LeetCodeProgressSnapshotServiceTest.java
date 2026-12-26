package com.careerpilot.leetcode.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.leetcode.dto.LeetCodeProgressSnapshotDto;
import com.careerpilot.leetcode.dto.LeetCodePublicProfileStats;
import com.careerpilot.leetcode.entity.LeetCodeProgressSnapshot;
import com.careerpilot.leetcode.repository.LeetCodeProgressSnapshotRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeetCodeProgressSnapshotServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private LeetCodeProgressSnapshotRepository snapshotRepository;

    @InjectMocks
    private LeetCodeProgressSnapshotService snapshotService;

    @Test
    void recordPublicProfileSync_savesAutomatedSnapshotAndPreservesTarget() {
        User user = User.builder().id(10L).name("Jane Doe").build();
        Student student = Student.builder().id(2L).user(user).build();
        LeetCodeProgressSnapshot previous = LeetCodeProgressSnapshot.builder()
                .student(student)
                .easySolved(12)
                .mediumSolved(8)
                .hardSolved(3)
                .totalSolved(23)
                .targetProblems(100)
                .build();

        when(studentRepository.findByUserId(10L)).thenReturn(Optional.of(student));
        when(snapshotRepository.findFirstByStudentIdOrderBySnapshotDateDesc(2L))
                .thenReturn(Optional.of(previous));
        when(snapshotRepository.save(any(LeetCodeProgressSnapshot.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        LeetCodeProgressSnapshotDto result = snapshotService.recordPublicProfileSync(
                10L,
<<<<<<< HEAD
                new LeetCodePublicProfileStats("janedoe", 13, 9, 3, 25, 117, null));

        assertEquals("AUTOMATED", result.getSource());
        assertEquals(25, result.getTotalSolved());
        assertEquals(117, result.getTotalSubmissions());
=======
                new LeetCodePublicProfileStats("janedoe", 13, 9, 3, 25, null));

        assertEquals("AUTOMATED", result.getSource());
        assertEquals(25, result.getTotalSolved());
>>>>>>> divya/main
        assertEquals(100, result.getTargetProblems());
        assertEquals(2, result.getDiffTotal());
        verify(snapshotRepository).save(any(LeetCodeProgressSnapshot.class));
    }
}
