package com.bizos.core.tenant;

import com.bizos.core.tenant.application.service.TenantAccessService;
import com.bizos.core.tenant.domain.model.TenantMembership;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TenantAccess {

    private final TenantAccessService accessService;

    public TenantAccess(
            TenantAccessService accessService
    ) {

        this.accessService = accessService;
    }

    @Transactional(
            propagation = Propagation.MANDATORY,
            readOnly = true
    )
    public TenantContext requireRead(
            String tenantPublicId,
            TenantPermission permission
    ) {

        var membership = accessService
                .requireReadMembership(
                        tenantPublicId,
                        permission
                );

        return toContext(membership);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public TenantContext requireWrite(
            String tenantPublicId,
            TenantPermission permission
    ) {

        var membership = accessService
                .requireWriteMembership(
                        tenantPublicId,
                        permission
                );

        return toContext(membership);
    }

    private TenantContext toContext(
            TenantMembership membership
    ) {

        var tenant = membership.getTenant();

        return new TenantContext(
                tenant.getId(),
                tenant.getPublicId(),
                membership.getUserId(),
                membership.getPublicId(),
                membership.getRole().name()
        );
    }
}