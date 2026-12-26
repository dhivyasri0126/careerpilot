package com.careerpilot.company.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewRequirementRequest {

    @NotNull
    private ReviewAction action;

    public enum ReviewAction {
        APPROVE,
        REJECT
    }
}
