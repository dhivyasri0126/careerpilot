package com.careerpilot.leetcode.service;

import com.careerpilot.leetcode.dto.LeetCodeProgressSnapshotDto;
<<<<<<< HEAD
import com.careerpilot.leetcode.dto.StaffLeetCodeRefreshResponse;
=======
>>>>>>> divya/main
import com.careerpilot.leetcode.repository.StudentLeetCodeProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class LeetCodeProgressSyncService {

    private final StudentLeetCodeProfileRepository profileRepository;
    private final LeetCodePublicProfileClient publicProfileClient;
    private final LeetCodeProgressSnapshotService snapshotService;
<<<<<<< HEAD
    private final LeetCodeActivityService activityService;
=======
>>>>>>> divya/main

    public LeetCodeProgressSnapshotDto syncStudentProgress(Long userId) {
        String username = profileRepository.findLeetcodeUsernameByStudentUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Submit a LeetCode profile URL before syncing progress."));

        return snapshotService.recordPublicProfileSync(userId, publicProfileClient.fetch(username));
    }
<<<<<<< HEAD

    public StaffLeetCodeRefreshResponse syncStudentProgressForStaff(Long userId, Long studentId) {
        String username = profileRepository.findLeetcodeUsernameByStudentUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Submit a LeetCode profile URL before syncing progress."));

        var stats = publicProfileClient.fetch(username);
        var recentSubmissions = publicProfileClient.fetchRecentSubmissions(username);
        LeetCodeProgressSnapshotDto snapshot = snapshotService.recordPublicProfileSync(userId, stats);
        activityService.recordRecentSubmissions(studentId, recentSubmissions);

        return new StaffLeetCodeRefreshResponse(
                snapshot,
                activityService.getRecentActivity(studentId));
    }
=======
>>>>>>> divya/main
}
