package com.careerpilot.student.dto;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class UpdateProfileRequestTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void tracksWhetherTargetCompanyFieldsWereProvidedIncludingExplicitNull() throws Exception {
        UpdateProfileRequest omitted = objectMapper.readValue("{}", UpdateProfileRequest.class);
        UpdateProfileRequest cleared = objectMapper.readValue(
                "{\"targetCompanyId\":null,\"targetCompanyRoleId\":null}",
                UpdateProfileRequest.class);

        assertFalse(omitted.isTargetCompanyIdProvided());
        assertFalse(omitted.isTargetCompanyRoleIdProvided());
        assertTrue(cleared.isTargetCompanyIdProvided());
        assertTrue(cleared.isTargetCompanyRoleIdProvided());
    }
}
