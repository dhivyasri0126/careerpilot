package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodeProgressSnapshotDto;
import com.careerpilot.leetcode.dto.LeetCodePublicProfileStats;
<<<<<<< HEAD
import com.careerpilot.leetcode.dto.LeetCodeSubmissionActivityDto;
import com.careerpilot.leetcode.dto.StaffLeetCodeRefreshResponse;
=======
>>>>>>> divya/main
import com.careerpilot.leetcode.repository.StudentLeetCodeProfileRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

<<<<<<< HEAD
import java.time.Instant;
import java.util.List;
=======
>>>>>>> divya/main
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeetCodeProgressSyncServiceTest {

    @Mock
    private StudentLeetCodeProfileRepository profileRepository;

    @Mock
    private LeetCodePublicProfileClient publicProfileClient;

    @Mock
    private LeetCodeProgressSnapshotService snapshotService;

<<<<<<< HEAD
    @Mock
    private LeetCodeActivityService activityService;

=======
>>>>>>> divya/main
    @InjectMocks
    private LeetCodeProgressSyncService syncService;

    @Test
    void syncStudentProgress_fetchesOnlyTheAuthenticatedStudentsSubmittedUsername() {
<<<<<<< HEAD
        LeetCodePublicProfileStats stats = new LeetCodePublicProfileStats("janedoe", 12, 8, 3, 23, 100, null);
=======
        LeetCodePublicProfileStats stats = new LeetCodePublicProfileStats("janedoe", 12, 8, 3, 23, null);
>>>>>>> divya/main
        LeetCodeProgressSnapshotDto snapshot = LeetCodeProgressSnapshotDto.builder()
                .studentId(2L)
                .totalSolved(23)
                .source("AUTOMATED")
                .build();
        when(profileRepository.findLeetcodeUsernameByStudentUserId(10L)).thenReturn(Optional.of("janedoe"));
        when(publicProfileClient.fetch("janedoe")).thenReturn(stats);
        when(snapshotService.recordPublicProfileSync(10L, stats)).thenReturn(snapshot);

        LeetCodeProgressSnapshotDto result = syncService.syncStudentProgress(10L);

        assertEquals("AUTOMATED", result.getSource());
        assertEquals(23, result.getTotalSolved());
        verify(publicProfileClient).fetch("janedoe");
        verify(snapshotService).recordPublicProfileSync(10L, stats);
    }

    @Test
<<<<<<< HEAD
    void syncStudentProgressForStaff_persistsRealSubmissionsAndReturnsRecentActivity() {
        LeetCodePublicProfileStats stats = new LeetCodePublicProfileStats("janedoe", 12, 8, 3, 23, 100, null);
        LeetCodeProgressSnapshotDto snapshot = LeetCodeProgressSnapshotDto.builder()
                .studentId(2L)
                .totalSolved(23)
                .totalSubmissions(100)
                .source("AUTOMATED")
                .build();
        LeetCodeSubmissionActivityDto submission = new LeetCodeSubmissionActivityDto(
                "9001", "Two Sum", "two-sum", "EASY", "Accepted", "java", Instant.EPOCH);
        when(profileRepository.findLeetcodeUsernameByStudentUserId(10L)).thenReturn(Optional.of("janedoe"));
        when(publicProfileClient.fetch("janedoe")).thenReturn(stats);
        when(publicProfileClient.fetchRecentSubmissions("janedoe")).thenReturn(List.of(submission));
        when(snapshotService.recordPublicProfileSync(10L, stats)).thenReturn(snapshot);
        when(activityService.getRecentActivity(2L)).thenReturn(List.of(submission));

        StaffLeetCodeRefreshResponse response = syncService.syncStudentProgressForStaff(10L, 2L);

        assertEquals(100, response.snapshot().getTotalSubmissions());
        assertEquals(List.of(submission), response.recentActivity());
        verify(activityService).recordRecentSubmissions(2L, List.of(submission));
    }

    @Test
=======
>>>>>>> divya/main
    void syncStudentProgress_doesNotCallLeetCodeWithoutSubmittedProfile() {
        when(profileRepository.findLeetcodeUsernameByStudentUserId(10L)).thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class, () -> syncService.syncStudentProgress(10L));

        verify(publicProfileClient, never()).fetch("janedoe");
        verify(snapshotService, never()).recordPublicProfileSync(10L, null);
    }
}
