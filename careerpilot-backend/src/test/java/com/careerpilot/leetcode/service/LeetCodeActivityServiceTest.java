package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodeSubmissionActivityDto;
import com.careerpilot.leetcode.entity.LeetCodeActivitySubmission;
import com.careerpilot.leetcode.repository.LeetCodeActivitySubmissionRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.stubbing.Answer;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeetCodeActivityServiceTest {

    @Mock
    private LeetCodeActivitySubmissionRepository activityRepository;

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private LeetCodeActivityService activityService;

    @Test
    void recordRecentSubmissions_savesOnlyNewUniqueSubmissionIds() {
        Student student = Student.builder().id(2L).build();
        LeetCodeSubmissionActivityDto existing = submission("100");
        LeetCodeSubmissionActivityDto duplicate = submission("101");

        when(activityRepository.findByStudent_IdAndExternalSubmissionIdIn(2L, List.of("100", "101")))
                .thenReturn(List.of(LeetCodeActivitySubmission.builder()
                        .externalSubmissionId("100")
                        .build()));
        when(studentRepository.findById(2L)).thenReturn(Optional.of(student));

        List<LeetCodeActivitySubmission> saved = new java.util.ArrayList<>();
        doAnswer((Answer<Iterable<LeetCodeActivitySubmission>>) invocation -> {
            Iterable<LeetCodeActivitySubmission> entities = invocation.getArgument(0);
            entities.forEach(saved::add);
            return entities;
        }).when(activityRepository).saveAll(org.mockito.ArgumentMatchers.any());

        activityService.recordRecentSubmissions(
                2L,
                List.of(existing, duplicate, duplicate));

        assertEquals(1, saved.size());
        assertEquals("101", saved.get(0).getExternalSubmissionId());
        assertEquals(2L, saved.get(0).getStudent().getId());
    }

    private static LeetCodeSubmissionActivityDto submission(String id) {
        return new LeetCodeSubmissionActivityDto(
                id,
                "Two Sum",
                "two-sum",
                "EASY",
                "Accepted",
                "java",
                Instant.now());
    }

}
