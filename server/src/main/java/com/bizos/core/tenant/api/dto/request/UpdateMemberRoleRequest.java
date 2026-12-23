package com.bizos.core.tenant.api.dto.request;

import com.bizos.core.tenant.domain.enums.TenantRole;

import jakarta.validation.constraints.NotNull;

public record UpdateMemberRoleRequest(

        @NotNull
        TenantRole role

) {
}