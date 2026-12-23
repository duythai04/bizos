package com.bizos.core.tenant.application.service;

import com.bizos.core.tenant.TenantPermission;
import com.bizos.core.tenant.domain.enums.TenantRole;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.stereotype.Service;

@Service
public class TenantAuthorizationService {

    public boolean hasPermission(
            TenantRole role,
            TenantPermission permission
    ) {

        if (role == null || permission == null) {

            return false;
        }

        return switch (permission) {

            case TENANT_READ,
                 BRANCH_READ,
                 PRODUCT_READ -> true;

            case TENANT_UPDATE,
                 MEMBER_READ,
                 MEMBER_INVITE,
                 MEMBER_UPDATE_ROLE,
                 MEMBER_DISABLE,
                 BRANCH_CREATE,
                 BRANCH_UPDATE ->

                    role == TenantRole.OWNER
                            || role == TenantRole.ADMIN;

            case PRODUCT_ACTIVATE ->

                    role == TenantRole.OWNER;
        };
    }

    public void requirePermission(
            TenantRole role,
            TenantPermission permission
    ) {

        if (!hasPermission(role, permission)) {

            throw new BusinessException(
                    ErrorCode.FORBIDDEN,
                    "Insufficient tenant permissions"
            );
        }
    }
}