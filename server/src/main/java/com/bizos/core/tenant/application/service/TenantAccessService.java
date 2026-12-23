package com.bizos.core.tenant.application.service;

import com.bizos.core.identity.TenantIdentityAccess;

import com.bizos.core.tenant.TenantPermission;
import com.bizos.core.tenant.domain.model.Tenant;
import com.bizos.core.tenant.domain.model.TenantMembership;
import com.bizos.core.tenant.domain.repository.TenantRepository;
import com.bizos.core.tenant.domain.repository.TenantMembershipRepository;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class TenantAccessService {

    private final TenantIdentityAccess identityAccess;

    private final TenantRepository tenantRepository;

    private final TenantMembershipRepository membershipRepository;

    private final TenantAuthorizationService authorizationService;

    public TenantAccessService(
            TenantIdentityAccess identityAccess,
            TenantRepository tenantRepository,
            TenantMembershipRepository membershipRepository,
            TenantAuthorizationService authorizationService
    ) {

        this.identityAccess = identityAccess;

        this.tenantRepository = tenantRepository;

        this.membershipRepository = membershipRepository;

        this.authorizationService = authorizationService;
    }

    @Transactional(
            propagation = Propagation.MANDATORY,
            readOnly = true
    )
    public TenantMembership requireReadMembership(
            String tenantPublicId,
            TenantPermission permission
    ) {

        if (permission == null || permission.isWrite()) {

            throw new IllegalArgumentException(
                    "Read permission is required"
            );
        }

        Long userId = identityAccess.requireActiveUserId();

        TenantMembership membership = membershipRepository
                .findByTenant_PublicIdAndUserId(
                        tenantPublicId,
                        userId
                )
                .orElseThrow(this::notFound);

        validateMembership(
                membership,
                permission
        );

        return membership;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public TenantMembership requireWriteMembership(
            String tenantPublicId,
            TenantPermission permission
    ) {

        if (permission == null || !permission.isWrite()) {

            throw new IllegalArgumentException(
                    "Write permission is required"
            );
        }

        if (TransactionSynchronizationManager
                .isCurrentTransactionReadOnly()) {

            throw new IllegalStateException(
                    "Tenant write requires a writable transaction"
            );
        }

        Long userId = identityAccess
                .requireActiveUserIdForUpdate();

        Tenant tenant = tenantRepository
                .findByPublicIdForUpdate(tenantPublicId)
                .orElseThrow(this::notFound);

        if (!tenant.isActive()) {

            throw notFound();
        }

        TenantMembership membership = membershipRepository
                .findMembershipForUpdate(
                        tenantPublicId,
                        userId
                )
                .orElseThrow(this::notFound);

        validateMembership(
                membership,
                permission
        );

        return membership;
    }

    private void validateMembership(
            TenantMembership membership,
            TenantPermission permission
    ) {

        if (!membership.isActive()
                || !membership.getTenant().isActive()) {

            throw notFound();
        }

        authorizationService.requirePermission(
                membership.getRole(),
                permission
        );
    }

    private BusinessException notFound() {

        return new BusinessException(
                ErrorCode.RESOURCE_NOT_FOUND,
                "Tenant not found"
        );
    }
}