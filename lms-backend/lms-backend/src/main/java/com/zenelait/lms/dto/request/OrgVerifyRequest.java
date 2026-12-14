package com.zenelait.lms.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OrgVerifyRequest {
    @NotBlank(message = "Organization Code or Email is required")
    private String identifier;

    @NotBlank(message = "Organization password is required")
    private String password;
}
