package com.bizos.core.tenant.application.service;

import com.bizos.core.identity.TenantIdentityAccess;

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

class TenantManagementServiceTest {

    private TenantIdentityAccess identityAccess;

    private TenantRepository tenantRepository;

    private TenantMembershipRepository membershipRepository;

    private TenantManagementService service;

    @BeforeEach
void setUp() {

    identityAccess = mock(TenantIdentityAccess.class);

    tenantRepository = mock(TenantRepository.class);

    membershipRepository =
            mock(TenantMembershipRepository.class);

    var authorizationService =
            new TenantAuthorizationService();

    var accessService = new TenantAccessService(
            identityAccess,
            tenantRepository,
            membershipRepository,
            authorizationService
    );

    service = new TenantManagementService(
            identityAccess,
            membershipRepository,
            accessService
    );
}

    @Test
    void shouldRejectAccessWithoutMembership() {

        when(identityAccess.requireActiveUserId())
                .thenReturn(1L);

        when(membershipRepository.findByTenant_PublicIdAndUserId(
                "tenant-public-id",
                1L
        )).thenReturn(Optional.empty());

        var exception = assertThrows(
                BusinessException.class,
                () -> service.getTenant("tenant-public-id")
        );

        assertEquals(
                ErrorCode.RESOURCE_NOT_FOUND,
                exception.getErrorCode()
        );
    }

    @Test
void shouldRejectTenantUpdateByStaff() {

    Tenant tenant = Tenant.create("Thai Coffee");

    TenantMembership membership =
            mock(TenantMembership.class);

    when(identityAccess.requireActiveUserIdForUpdate())
            .thenReturn(1L);

    when(membership.isActive())
            .thenReturn(true);

    when(membership.getTenant())
            .thenReturn(tenant);

    when(membership.getRole())
            .thenReturn(TenantRole.STAFF);

    when(tenantRepository.findByPublicIdForUpdate(
            tenant.getPublicId()
    )).thenReturn(Optional.of(tenant));

    when(membershipRepository.findMembershipForUpdate(
            tenant.getPublicId(),
            1L
    )).thenReturn(Optional.of(membership));

    var exception = assertThrows(
            BusinessException.class,
            () -> service.updateTenant(
                    tenant.getPublicId(),
                    "Updated Coffee"
            )
    );

    assertEquals(
            ErrorCode.FORBIDDEN,
            exception.getErrorCode()
    );

    assertEquals(
            "Thai Coffee",
            tenant.getName()
    );
}
}