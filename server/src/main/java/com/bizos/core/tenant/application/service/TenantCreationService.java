package com.bizos.core.tenant.application.service;

import com.bizos.core.identity.TenantIdentityAccess;

import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.enums.TenantStatus;
import com.bizos.core.tenant.domain.model.Tenant;
import com.bizos.core.tenant.domain.model.TenantMembership;
import com.bizos.core.tenant.domain.repository.TenantRepository;
import com.bizos.core.tenant.domain.repository.TenantMembershipRepository;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TenantCreationService {

    private final TenantIdentityAccess identityAccess;

    private final TenantRepository tenantRepository;

    private final TenantMembershipRepository membershipRepository;

    public TenantCreationService(
            TenantIdentityAccess identityAccess,
            TenantRepository tenantRepository,
            TenantMembershipRepository membershipRepository
    ) {
        this.identityAccess = identityAccess;

        this.tenantRepository = tenantRepository;

        this.membershipRepository = membershipRepository;
    }

    @Transactional
    public CreatedTenant createTenant(String name) {

        Tenant tenant;

        try {

            tenant = Tenant.create(name);

        } catch (IllegalArgumentException exception) {

            throw new BusinessException(
                    ErrorCode.VALIDATION_ERROR,
                    exception.getMessage()
            );
        }

        Long userId = identityAccess
                .requireActiveUserIdForUpdate();

        Tenant savedTenant = tenantRepository.save(tenant);

        TenantMembership membership =
                TenantMembership.createOwner(
                        savedTenant,
                        userId
                );

        membershipRepository.save(membership);

        return new CreatedTenant(
                savedTenant.getPublicId(),
                savedTenant.getName(),
                savedTenant.getStatus(),
                membership.getRole()
        );
    }

    public record CreatedTenant(
            String publicId,
            String name,
            TenantStatus status,
            TenantRole role
    ) {
    }
}