package com.careerpilot.student.dto;

<<<<<<< HEAD
=======
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonSetter;
>>>>>>> divya/main
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequest {
    private String college;
    private String department;
    private BigDecimal cgpa;
    private Integer graduationYear;
    private String phone;
    private String bio;
    private Long targetCompanyId;
    private Long targetCompanyRoleId;
<<<<<<< HEAD
=======

    @JsonIgnore
    private boolean targetCompanyIdProvided;

    @JsonIgnore
    private boolean targetCompanyRoleIdProvided;

    @JsonSetter("targetCompanyId")
    public void setTargetCompanyId(Long targetCompanyId) {
        this.targetCompanyId = targetCompanyId;
        this.targetCompanyIdProvided = true;
    }

    @JsonSetter("targetCompanyRoleId")
    public void setTargetCompanyRoleId(Long targetCompanyRoleId) {
        this.targetCompanyRoleId = targetCompanyRoleId;
        this.targetCompanyRoleIdProvided = true;
    }
>>>>>>> divya/main
}
