package com.bizos.core.tenant.application.service;

import com.bizos.core.identity.TenantIdentityAccess;

import com.bizos.core.tenant.TenantAccess;
import com.bizos.core.tenant.TenantPermission;
import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.model.Tenant;
import com.bizos.core.tenant.domain.model.TenantMembership;
import com.bizos.core.tenant.domain.repository.TenantRepository;
import com.bizos.core.tenant.domain.repository.TenantMembershipRepository;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TenantAccessServiceTest {

    private static final String TENANT_ID =
            "11111111-1111-4111-8111-111111111111";

    private TenantIdentityAccess identityAccess;

    private TenantMembershipRepository membershipRepository;

    private TenantAccessService service;

    private TenantAuthorizationService authorizationService;

    @BeforeEach
    void setUp() {

        identityAccess = mock(TenantIdentityAccess.class);

        TenantRepository tenantRepository =
                mock(TenantRepository.class);

        membershipRepository =
                mock(TenantMembershipRepository.class);

        authorizationService =
                new TenantAuthorizationService();

        service = new TenantAccessService(
                identityAccess,
                tenantRepository,
                membershipRepository,
                authorizationService
        );
    }

    @Test
    void shouldResolveVerifiedTenantContext() {

        Tenant tenant = mock(Tenant.class);

        TenantMembership membership =
                mock(TenantMembership.class);

        when(identityAccess.requireActiveUserId())
                .thenReturn(1L);

        when(tenant.getId()).thenReturn(42L);

        when(tenant.getPublicId()).thenReturn(TENANT_ID);

        when(tenant.isActive()).thenReturn(true);

        when(membership.getTenant()).thenReturn(tenant);

        when(membership.getUserId()).thenReturn(1L);

        when(membership.getRole()).thenReturn(TenantRole.STAFF);

        when(membership.isActive()).thenReturn(true);

        when(membershipRepository
                .findByTenant_PublicIdAndUserId(
                        TENANT_ID,
                        1L
                )
        ).thenReturn(Optional.of(membership));

        var access = new TenantAccess(service);

        var context = access.requireRead(
                TENANT_ID,
                TenantPermission.BRANCH_READ
        );

        assertEquals(42L, context.tenantId().longValue());

        assertEquals(TENANT_ID, context.tenantPublicId());

        assertEquals(1L, context.userId().longValue());

        assertEquals("STAFF", context.role());
    }

    @Test
    void shouldRejectInactiveMembership() {

        TenantMembership membership =
                mock(TenantMembership.class);

        when(identityAccess.requireActiveUserId())
                .thenReturn(1L);

        when(membership.isActive()).thenReturn(false);

        when(membershipRepository
                .findByTenant_PublicIdAndUserId(
                        TENANT_ID,
                        1L
                )
        ).thenReturn(Optional.of(membership));

        var exception = assertThrows(
                BusinessException.class,
                () -> service.requireReadMembership(
                        TENANT_ID,
                        TenantPermission.TENANT_READ
                )
        );

        assertEquals(
                ErrorCode.RESOURCE_NOT_FOUND,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldEnforcePermissionMatrix() {

        assertTrue(
                authorizationService.hasPermission(
                        TenantRole.OWNER,
                        TenantPermission.PRODUCT_ACTIVATE
                )
        );

        assertTrue(
                authorizationService.hasPermission(
                        TenantRole.ADMIN,
                        TenantPermission.BRANCH_CREATE
                )
        );

        assertFalse(
                authorizationService.hasPermission(
                        TenantRole.ADMIN,
                        TenantPermission.PRODUCT_ACTIVATE
                )
        );

        assertFalse(
                authorizationService.hasPermission(
                        TenantRole.STAFF,
                        TenantPermission.BRANCH_CREATE
                )
        );
    }
}