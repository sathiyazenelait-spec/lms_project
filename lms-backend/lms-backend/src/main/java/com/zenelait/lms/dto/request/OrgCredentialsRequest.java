package com.zenelait.lms.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class OrgCredentialsRequest {
    @NotBlank(message = "Organization password is required")
    @Size(min = 4, message = "Organization password must be at least 4 characters")
    private String orgPassword;
}
