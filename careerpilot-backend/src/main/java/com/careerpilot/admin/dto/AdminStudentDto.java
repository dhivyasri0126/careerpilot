package com.careerpilot.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStudentDto {
    private Long studentId;
    private Long userId;
    private String name;
    private String email;
    private String college;
    private String department;
    private Integer graduationYear;
    private List<AssignedStaffInfo> assignedStaff;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AssignedStaffInfo {
        private Long staffUserId;
        private String staffName;
        private String staffEmail;
    }
}
