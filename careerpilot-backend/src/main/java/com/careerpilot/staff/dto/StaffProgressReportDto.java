package com.careerpilot.staff.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StaffProgressReportDto {
    private long totalAssignedStudents;
    private long totalSolvedProblems;
    private long totalEasySolved;
    private long totalMediumSolved;
    private long totalHardSolved;
    private double averageProblemsSolved;
    private double overallCompletionRate;
    private long overdueAssignmentsTotal;
    private Map<String, Long> difficultyBreakdown;
    private List<StaffStudentSummaryDto> students;
    private List<StaffStudentSummaryDto> studentsNeedingSupport;
}
