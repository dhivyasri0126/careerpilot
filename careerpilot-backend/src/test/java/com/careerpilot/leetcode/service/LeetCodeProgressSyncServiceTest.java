package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodeProgressSnapshotDto;
import com.careerpilot.leetcode.dto.LeetCodePublicProfileStats;
import com.careerpilot.leetcode.repository.StudentLeetCodeProfileRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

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

    @InjectMocks
    private LeetCodeProgressSyncService syncService;

    @Test
    void syncStudentProgress_fetchesOnlyTheAuthenticatedStudentsSubmittedUsername() {
        LeetCodePublicProfileStats stats = new LeetCodePublicProfileStats("janedoe", 12, 8, 3, 23, null);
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
    void syncStudentProgress_doesNotCallLeetCodeWithoutSubmittedProfile() {
        when(profileRepository.findLeetcodeUsernameByStudentUserId(10L)).thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class, () -> syncService.syncStudentProgress(10L));

        verify(publicProfileClient, never()).fetch("janedoe");
        verify(snapshotService, never()).recordPublicProfileSync(10L, null);
    }
}
