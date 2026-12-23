package com.bizos.core.product;

import com.bizos.core.tenant.TenantAccess;
import com.bizos.core.tenant.TenantContext;
import com.bizos.core.tenant.TenantPermission;

import com.bizos.core.product.domain.model.TenantProduct;
import com.bizos.core.product.domain.repository.TenantProductRepository;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductAccess {

    private final TenantAccess tenantAccess;

    private final TenantProductRepository repository;

    public ProductAccess(
            TenantAccess tenantAccess,
            TenantProductRepository repository
    ) {

        this.tenantAccess = tenantAccess;

        this.repository = repository;
    }

    @Transactional(
            propagation = Propagation.MANDATORY,
            readOnly = true
    )
    public TenantContext requireRead(
            String tenantPublicId,
            String productCode,
            TenantPermission permission
    ) {

        TenantContext context = tenantAccess.requireRead(
                tenantPublicId,
                permission
        );

        requireActivated(
                context.tenantId(),
                productCode
        );

        return context;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public TenantContext requireWrite(
            String tenantPublicId,
            String productCode,
            TenantPermission permission
    ) {

        TenantContext context = tenantAccess.requireWrite(
                tenantPublicId,
                permission
        );

        requireActivated(
                context.tenantId(),
                productCode
        );

        return context;
    }

    private void requireActivated(
            Long tenantId,
            String productCode
    ) {

        boolean activated = repository
                .findByTenantIdAndProduct_Code(
                        tenantId,
                        productCode
                )
                .filter(TenantProduct::isActive)
                .isPresent();

        if (!activated) {

            throw new BusinessException(
                    ErrorCode.FORBIDDEN,
                    "Product is not activated for this tenant"
            );
        }
    }
}