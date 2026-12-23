package com.bizos.core.tenant.api.dto.response;

import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.enums.TenantMembershipStatus;

import java.time.Instant;

public record TenantMemberResponse(

        String publicId,

        String userPublicId,

        String fullName,

        String email,

        TenantRole role,

        TenantMembershipStatus status,

        Instant invitationExpiresAt

) {
}