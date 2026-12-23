package com.bizos.core.tenant.application.service;

import com.bizos.core.identity.TenantIdentityAccess;

import com.bizos.core.tenant.api.dto.response.TenantResponse;
import com.bizos.core.tenant.domain.enums.TenantMembershipStatus;
import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.model.Tenant;
import com.bizos.core.tenant.domain.model.TenantMembership;
import com.bizos.core.tenant.domain.repository.TenantRepository;
import com.bizos.core.tenant.domain.repository.TenantMembershipRepository;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TenantManagementService {

    private final TenantIdentityAccess identityAccess;

    private final TenantRepository tenantRepository;

    private final TenantMembershipRepository membershipRepository;

    public TenantManagementService(
            TenantIdentityAccess identityAccess,
            TenantRepository tenantRepository,
            TenantMembershipRepository membershipRepository
    ) {
        this.identityAccess = identityAccess;

        this.tenantRepository = tenantRepository;

        this.membershipRepository = membershipRepository;
    }

    @Transactional(readOnly = true)
    public List<TenantResponse> getMyTenants() {

        Long userId = identityAccess.requireActiveUserId();

        return membershipRepository
                .findAllByUserIdAndStatusOrderByIdAsc(
                        userId,
                        TenantMembershipStatus.ACTIVE
                )
                .stream()
                .filter(membership ->
                        membership.getTenant().isActive()
                )
                .map(TenantResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TenantResponse getTenant(String publicId) {

        Long userId = identityAccess.requireActiveUserId();

        TenantMembership membership = membershipRepository
                .findByTenant_PublicIdAndUserId(
                        publicId,
                        userId
                )
                .orElseThrow(this::tenantNotFound);

        if (!membership.isActive()
                || !membership.getTenant().isActive()) {

            throw tenantNotFound();
        }

        return TenantResponse.from(membership);
    }

    @Transactional
    public TenantResponse updateTenant(
            String publicId,
            String name
    ) {

        Long userId = identityAccess
                .requireActiveUserIdForUpdate();

        TenantMembership membership = membershipRepository
                .findMembershipForUpdate(
                        publicId,
                        userId
                )
                .orElseThrow(this::tenantNotFound);

        if (!membership.isActive()) {

            throw tenantNotFound();
        }

        Tenant tenant = tenantRepository
                .findByPublicIdForUpdate(publicId)
                .orElseThrow(this::tenantNotFound);

        if (!tenant.isActive()) {

            throw tenantNotFound();
        }

        requireManagementPermission(membership);

        try {

            tenant.rename(name);

        } catch (IllegalArgumentException exception) {

            throw new BusinessException(
                    ErrorCode.VALIDATION_ERROR,
                    exception.getMessage()
            );
        }

        return new TenantResponse(
                tenant.getPublicId(),
                tenant.getName(),
                tenant.getStatus(),
                membership.getRole()
        );
    }

    private void requireManagementPermission(
            TenantMembership membership
    ) {

        TenantRole role = membership.getRole();

        if (role != TenantRole.OWNER
                && role != TenantRole.ADMIN) {

            throw new BusinessException(
                    ErrorCode.FORBIDDEN,
                    "Insufficient tenant permissions"
            );
        }
    }

    private BusinessException tenantNotFound() {

        return new BusinessException(
                ErrorCode.RESOURCE_NOT_FOUND,
                "Tenant not found"
        );
    }
}