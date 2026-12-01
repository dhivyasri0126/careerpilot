package com.careerpilot.leetcode.controller;

import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.leetcode.dto.StudentLeetCodeProfileDto;
import com.careerpilot.leetcode.dto.LeetCodeProgressSnapshotDto;
import com.careerpilot.leetcode.service.LeetCodeProgressSyncService;
import com.careerpilot.leetcode.service.StudentLeetCodeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.times;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class StudentLeetCodeControllerTest {

    private MockMvc mockMvc;

    @Mock
    private StudentLeetCodeService studentLeetCodeService;

    @Mock
    private LeetCodeProgressSyncService progressSyncService;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private StudentLeetCodeController studentLeetCodeController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(studentLeetCodeController).build();
    }

    @Test
    void getMyProfile_Success() throws Exception {
        Role studentRole = Role.builder().id(1L).name("STUDENT").build();
        User studentUser = User.builder().id(10L).email("student@careerpilot.com").name("Jane Doe").role(studentRole).build();

        StudentLeetCodeProfileDto dto = StudentLeetCodeProfileDto.builder()
                .id(1L)
                .studentId(2L)
                .userId(10L)
                .studentName("Jane Doe")
                .studentEmail("student@careerpilot.com")
                .leetcodeUrl("https://leetcode.com/u/janedoe/")
                .leetcodeUsername("janedoe")
                .status("VERIFIED")
                .build();

        when(userRepository.findByEmail("student@careerpilot.com")).thenReturn(Optional.of(studentUser));
        when(studentLeetCodeService.getMyProfile(10L)).thenReturn(dto);

        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken("student@careerpilot.com", null);
        SecurityContextHolder.getContext().setAuthentication(auth);

        mockMvc.perform(get("/api/v1/students/leetcode/profile")
                .principal(auth)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.leetcodeUsername").value("janedoe"))
                .andExpect(jsonPath("$.status").value("VERIFIED"));
    }

    @Test
    void syncMyProgress_UsesAuthenticatedStudent() throws Exception {
        Role studentRole = Role.builder().id(1L).name("STUDENT").build();
        User studentUser = User.builder().id(10L).email("student@careerpilot.com").name("Jane Doe").role(studentRole).build();
        LeetCodeProgressSnapshotDto snapshot = LeetCodeProgressSnapshotDto.builder()
                .studentId(2L)
                .easySolved(12)
                .mediumSolved(8)
                .hardSolved(3)
                .totalSolved(23)
                .source("AUTOMATED")
                .build();

        when(userRepository.findByEmail("student@careerpilot.com")).thenReturn(Optional.of(studentUser));
        when(progressSyncService.syncStudentProgress(10L)).thenReturn(snapshot);

        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken("student@careerpilot.com", null);
        mockMvc.perform(post("/api/v1/students/leetcode/sync").principal(auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSolved").value(23))
                .andExpect(jsonPath("$.source").value("AUTOMATED"));

        verify(progressSyncService, times(1)).syncStudentProgress(10L);
    }
}
