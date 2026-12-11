package com.careerpilot.staff.controller;

import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.LeetCodeProgressSnapshotDto;
import com.careerpilot.leetcode.dto.LeetCodeSubmissionActivityDto;
import com.careerpilot.leetcode.dto.StaffLeetCodeRefreshResponse;
import com.careerpilot.staff.service.StaffService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class StaffStudentLeetCodeControllerTest {

    private MockMvc mockMvc;

    @Mock
    private StaffService staffService;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private StaffStudentController controller;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void refreshStudentLeetCode_returnsSnapshotAndRecentActivity() throws Exception {
        Role role = Role.builder().id(2L).name("STAFF").build();
        User staff = User.builder().id(5L).email("staff@example.com").role(role).build();
        LeetCodeProgressSnapshotDto snapshot = LeetCodeProgressSnapshotDto.builder()
                .studentId(2L)
                .totalSolved(25)
                .totalSubmissions(110)
                .source("AUTOMATED")
                .snapshotDate(Instant.parse("2026-12-10T12:00:00Z"))
                .build();
        LeetCodeSubmissionActivityDto submission = new LeetCodeSubmissionActivityDto(
                "9001", "Two Sum", "two-sum", "EASY", "Accepted", "java",
                Instant.parse("2026-12-10T11:00:00Z"));
        StaffLeetCodeRefreshResponse response = new StaffLeetCodeRefreshResponse(snapshot, List.of(submission));
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken("staff@example.com", null);

        when(userRepository.findByEmail("staff@example.com")).thenReturn(Optional.of(staff));
        when(staffService.refreshStudentLeetCodeProgress(5L, false, 2L)).thenReturn(response);

        mockMvc.perform(post("/api/v1/staff/students/2/leetcode/refresh")
                        .principal(auth)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.snapshot.totalSubmissions").value(110))
                .andExpect(jsonPath("$.recentActivity[0].title").value("Two Sum"))
                .andExpect(jsonPath("$.recentActivity[0].difficulty").value("EASY"));

        verify(staffService).refreshStudentLeetCodeProgress(5L, false, 2L);
    }
}
