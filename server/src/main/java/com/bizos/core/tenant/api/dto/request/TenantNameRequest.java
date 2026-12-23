package com.bizos.core.tenant.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TenantNameRequest(

        @NotBlank(message = "Tenant name is required")
        @Size(
                max = 150,
                message = "Tenant name must not exceed 150 characters"
        )
        String name

) {

    public TenantNameRequest {

        if (name != null) {

            name = name.strip();
        }
    }
}