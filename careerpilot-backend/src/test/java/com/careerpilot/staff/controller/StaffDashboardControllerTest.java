package com.careerpilot.staff.controller;

import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.staff.dto.StaffDashboardSummaryDto;
import com.careerpilot.staff.service.StaffService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class StaffDashboardControllerTest {

    private MockMvc mockMvc;

    @Mock
    private StaffService staffService;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private StaffDashboardController staffDashboardController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(staffDashboardController).build();
    }

    @Test
    void getOverview_Success() throws Exception {
        Role staffRole = Role.builder().id(2L).name("STAFF").build();
        User staffUser = User.builder().id(5L).email("staff@careerpilot.com").name("Prof. Smith").role(staffRole).build();

        StaffDashboardSummaryDto summary = StaffDashboardSummaryDto.builder()
                .totalAssignedStudents(25)
                .profileSubmittedCount(20)
                .profileNotSubmittedCount(5)
                .totalAssignedProblems(50)
                .pendingSubmissions(4)
                .studentsMeetingTarget(18)
                .overallCompletionRate(72.5)
                .totalApprovedSubmissions(36)
                .totalOverdueAssignments(3)
                .build();

        when(userRepository.findByEmail("staff@careerpilot.com")).thenReturn(Optional.of(staffUser));
        when(staffService.getDashboardSummary(5L, false)).thenReturn(summary);

        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken("staff@careerpilot.com", null);
        SecurityContextHolder.getContext().setAuthentication(auth);

        mockMvc.perform(get("/api/v1/staff/overview")
                .principal(auth)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAssignedStudents").value(25))
                .andExpect(jsonPath("$.profileSubmittedCount").value(20))
                .andExpect(jsonPath("$.overallCompletionRate").value(72.5));
    }
}
