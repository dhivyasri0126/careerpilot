package com.careerpilot.codingprofile.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.codingprofile.client.AuthorizedCodingPlatformClient;
import com.careerpilot.codingprofile.client.GitHubProfileClient;
import com.careerpilot.codingprofile.dto.LinkCodingProfileRequest;
import com.careerpilot.codingprofile.entity.CodingProfileSnapshot;
import com.careerpilot.codingprofile.entity.StudentCodingProfile;
import com.careerpilot.codingprofile.repository.CodingProfileSnapshotRepository;
import com.careerpilot.codingprofile.repository.StudentCodingProfileRepository;
import com.careerpilot.leetcode.repository.LeetCodeProgressSnapshotRepository;
import com.careerpilot.leetcode.repository.StudentLeetCodeProfileRepository;
import com.careerpilot.leetcode.service.LeetCodePublicProfileClient;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CodingProfileSyncStatusTest {

    @Mock private StudentCodingProfileRepository codingProfileRepository;
    @Mock private CodingProfileSnapshotRepository codingSnapshotRepository;
    @Mock private StudentLeetCodeProfileRepository leetCodeProfileRepository;
    @Mock private LeetCodeProgressSnapshotRepository leetCodeSnapshotRepository;
    @Mock private LeetCodePublicProfileClient leetCodeClient;
    @Mock private GitHubProfileClient gitHubClient;
    @Mock private AuthorizedCodingPlatformClient authorizedPlatformClient;
    @Mock private StudentRepository studentRepository;
    @Mock private UserRepository userRepository;
    @Mock private StaffService staffService;
    @InjectMocks private CodingProfileService service;

    @Test
    void linksGfgAsManualWhenNoProviderApprovedSyncIsConfigured() {
        User user = User.builder().id(9L).name("Student").email("student@example.test").build();
        Student student = Student.builder().id(2L).user(user).build();
        when(studentRepository.findByUserId(9L)).thenReturn(Optional.of(student));
        when(codingProfileRepository.findByStudentIdAndPlatform(2L, "GEEKSFORGEEKS"))
                .thenReturn(Optional.empty());
        when(codingProfileRepository.save(any(StudentCodingProfile.class))).thenAnswer(invocation -> {
            StudentCodingProfile profile = invocation.getArgument(0);
            profile.setId(10L);
            return profile;
        });
        when(codingProfileRepository.findById(10L)).thenAnswer(invocation ->
                codingProfileRepository.findByStudentIdAndPlatform(2L, "GEEKSFORGEEKS"));
        when(codingSnapshotRepository.findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(2L, "GEEKSFORGEEKS"))
                .thenReturn(Optional.empty());

        var result = service.linkProfileForStudent(9L,
                new LinkCodingProfileRequest("GEEKSFORGEEKS", "gfg_student"));

        assertThat(result.username()).isEqualTo("gfg_student");
        assertThat(result.authorizedSyncSupported()).isFalse();
        assertThat(result.lastSyncStatus()).isEqualTo("UNSUPPORTED");
        assertThat(result.lastSyncAttemptAt()).isNull();
        assertThat(result.lastSyncError()).contains("No official public API");
        verify(authorizedPlatformClient, never()).fetch(any(), any(), any(), any());
    }

    @Test
    void rejectsProfileUrlsWithoutAPlatformUsername() {
        User user = User.builder().id(9L).name("Student").email("student@example.test").build();
        Student student = Student.builder().id(2L).user(user).build();
        when(studentRepository.findByUserId(9L)).thenReturn(Optional.of(student));

        assertThatThrownBy(() -> service.linkProfileForStudent(9L,
                new LinkCodingProfileRequest("GEEKSFORGEEKS",
                        "https://www.geeksforgeeks.org/problems/two-sum/")))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("does not contain a valid GEEKSFORGEEKS username");

        verify(codingProfileRepository, never()).save(any(StudentCodingProfile.class));
    }

    @Test
    void recordsRateLimitAttemptAndPreservesPreviousSuccessfulSnapshotTime() {
        User user = User.builder().id(9L).name("Student").email("student@example.test").build();
        Student student = Student.builder().id(2L).user(user).build();
        Instant previousSync = Instant.parse("2026-01-01T00:00:00Z");
        StudentCodingProfile profile = StudentCodingProfile.builder()
                .id(10L)
                .student(student)
                .platform("GEEKSFORGEEKS")
                .profileUrl("https://www.geeksforgeeks.org/user/gfg_student/")
                .username("gfg_student")
                .lastSyncedAt(previousSync)
                .build();
        when(studentRepository.findByUserId(9L)).thenReturn(Optional.of(student));
        when(codingProfileRepository.findByStudentIdAndPlatform(2L, "GEEKSFORGEEKS"))
                .thenReturn(Optional.of(profile));
        when(authorizedPlatformClient.fetch("GEEKSFORGEEKS", "https://api.example.test/{username}", null, "gfg_student"))
                .thenThrow(new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "rate limited"));
        ReflectionTestUtils.setField(service, "gfgApiUrl", "https://api.example.test/{username}");

        assertThatThrownBy(() -> service.syncMyProfile(9L, "GEEKSFORGEEKS"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("rate limited");

        assertThat(profile.getLastSyncStatus()).isEqualTo("RATE_LIMITED");
        assertThat(profile.getLastSyncError()).isEqualTo("rate limited");
        assertThat(profile.getLastSyncAttemptAt()).isNotNull();
        assertThat(profile.getLastSyncedAt()).isEqualTo(previousSync);
        verify(codingSnapshotRepository, never()).save(any(CodingProfileSnapshot.class));
    }
}
