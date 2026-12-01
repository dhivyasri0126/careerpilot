package com.careerpilot.staff.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignStudentRequest {
    private Long staffUserId; // optional, defaults to current staff user

    @NotEmpty(message = "At least one student ID is required")
    private List<Long> studentIds;
}
