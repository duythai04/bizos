package com.bizos.core.tenant.application.service;

import com.bizos.core.identity.TenantIdentityAccess;

import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.enums.TenantStatus;
import com.bizos.core.tenant.domain.enums.TenantMembershipStatus;
import com.bizos.core.tenant.domain.model.Tenant;
import com.bizos.core.tenant.domain.model.TenantMembership;
import com.bizos.core.tenant.domain.repository.TenantRepository;
import com.bizos.core.tenant.domain.repository.TenantMembershipRepository;

import com.bizos.shared.exception.BusinessException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.mockito.ArgumentCaptor;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TenantCreationServiceTest {

    private TenantIdentityAccess identityAccess;

    private TenantRepository tenantRepository;

    private TenantMembershipRepository membershipRepository;

    private TenantCreationService service;

    @BeforeEach
    void setUp() {

        identityAccess = mock(TenantIdentityAccess.class);

        tenantRepository = mock(TenantRepository.class);

        membershipRepository =
                mock(TenantMembershipRepository.class);

        service = new TenantCreationService(
                identityAccess,
                tenantRepository,
                membershipRepository
        );
    }

    @Test
    void shouldCreateTenantWithOwnerMembership() {

        when(identityAccess.requireActiveUserIdForUpdate())
                .thenReturn(1L);

        when(tenantRepository.save(any(Tenant.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        var result = service.createTenant(" Thai Coffee ");

        assertNotNull(result.publicId());

        assertEquals("Thai Coffee", result.name());

        assertEquals(TenantStatus.ACTIVE, result.status());

        assertEquals(TenantRole.OWNER, result.role());

        var captor = ArgumentCaptor.forClass(
                TenantMembership.class
        );

        verify(membershipRepository).save(captor.capture());

        TenantMembership membership = captor.getValue();

        assertEquals(1L, membership.getUserId().longValue());

        assertEquals(TenantRole.OWNER, membership.getRole());

        assertEquals(
                TenantMembershipStatus.ACTIVE,
                membership.getStatus()
        );

        assertEquals(
                result.publicId(),
                membership.getTenant().getPublicId()
        );
    }

    @Test
    void shouldRejectInvalidTenantName() {

        assertThrows(
                BusinessException.class,
                () -> service.createTenant(" ")
        );

        verifyNoInteractions(
                identityAccess,
                tenantRepository,
                membershipRepository
        );
    }
}