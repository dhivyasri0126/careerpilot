package com.careerpilot.leetcode.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentLeetCodeProfileDto {
    private Long id;
    private Long studentId;
    private Long userId;
    private String studentName;
    private String studentEmail;
    private String leetcodeUrl;
    private String leetcodeUsername;
    private String status; // NOT_SUBMITTED, SUBMITTED, VERIFIED, NEEDS_CORRECTION
    private String staffFeedback;
    private String verifiedByName;
    private Instant verifiedAt;
    private Instant createdAt;
    private Instant updatedAt;
}
