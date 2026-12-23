package com.bizos.core.tenant.api.dto.response;

import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.enums.TenantStatus;
import com.bizos.core.tenant.domain.model.TenantMembership;

public record TenantResponse(

        String publicId,

        String name,

        TenantStatus status,

        TenantRole role

) {

    public static TenantResponse from(
            TenantMembership membership
    ) {

        var tenant = membership.getTenant();

        return new TenantResponse(
                tenant.getPublicId(),
                tenant.getName(),
                tenant.getStatus(),
                membership.getRole()
        );
    }
}