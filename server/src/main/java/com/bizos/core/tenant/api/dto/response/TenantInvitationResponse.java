package com.bizos.core.tenant.api.dto.response;

import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.model.TenantMembership;

import java.time.Instant;

public record TenantInvitationResponse(

        String publicId,

        String tenantPublicId,

        String tenantName,

        TenantRole role,

        Instant expiresAt

) {

    public static TenantInvitationResponse from(
            TenantMembership membership
    ) {

        return new TenantInvitationResponse(
                membership.getInvitationPublicId(),
                membership.getTenant().getPublicId(),
                membership.getTenant().getName(),
                membership.getRole(),
                membership.getInvitationExpiresAt()
        );
    }
}