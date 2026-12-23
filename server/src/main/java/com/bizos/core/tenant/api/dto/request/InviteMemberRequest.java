package com.bizos.core.tenant.api.dto.request;

import com.bizos.core.tenant.domain.enums.TenantRole;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record InviteMemberRequest(

        @NotBlank
        @Email
        @Size(max = 254)
        String email,

        @NotNull
        TenantRole role

) {
}