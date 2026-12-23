package com.bizos.core.tenant.application.service;

import com.bizos.core.identity.TenantIdentityAccess;

import com.bizos.core.tenant.TenantPermission;
import com.bizos.core.tenant.api.dto.response.TenantResponse;
import com.bizos.core.tenant.domain.enums.TenantMembershipStatus;
import com.bizos.core.tenant.domain.repository.TenantMembershipRepository;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TenantManagementService {

    private final TenantIdentityAccess identityAccess;

    private final TenantMembershipRepository membershipRepository;

    private final TenantAccessService accessService;

    public TenantManagementService(
            TenantIdentityAccess identityAccess,
            TenantMembershipRepository membershipRepository,
            TenantAccessService accessService
    ) {

        this.identityAccess = identityAccess;

        this.membershipRepository = membershipRepository;

        this.accessService = accessService;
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

        var membership = accessService
                .requireReadMembership(
                        publicId,
                        TenantPermission.TENANT_READ
                );

        return TenantResponse.from(membership);
    }

    @Transactional
    public TenantResponse updateTenant(
            String publicId,
            String name
    ) {

        var membership = accessService
                .requireWriteMembership(
                        publicId,
                        TenantPermission.TENANT_UPDATE
                );

        try {

            membership.getTenant().rename(name);

        } catch (IllegalArgumentException exception) {

            throw new BusinessException(
                    ErrorCode.VALIDATION_ERROR,
                    exception.getMessage()
            );
        }

        return TenantResponse.from(membership);
    }
}