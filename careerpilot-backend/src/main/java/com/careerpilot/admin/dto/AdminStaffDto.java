package com.careerpilot.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStaffDto {
    private Long id;
    private String name;
    private String email;
    private boolean active;
    private long assignedStudentCount;
    private Instant createdAt;
}
