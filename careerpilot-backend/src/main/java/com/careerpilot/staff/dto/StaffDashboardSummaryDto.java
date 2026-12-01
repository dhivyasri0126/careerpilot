package com.careerpilot.staff.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StaffDashboardSummaryDto {
    private long totalAssignedStudents;
    private long profileSubmittedCount;
    private long profileNotSubmittedCount;
    private long totalAssignedProblems;
    private long pendingSubmissions;
    private long studentsMeetingTarget;
    private double overallCompletionRate;
    private long totalApprovedSubmissions;
    private long totalOverdueAssignments;
}
