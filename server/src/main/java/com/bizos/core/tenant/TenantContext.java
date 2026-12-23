package com.bizos.core.tenant;

public record TenantContext(

        Long tenantId,

        String tenantPublicId,

        Long userId,

        String membershipPublicId,

        String role

) {
}