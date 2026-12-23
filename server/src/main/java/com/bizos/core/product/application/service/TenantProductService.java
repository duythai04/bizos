package com.bizos.core.product.application.service;

import com.bizos.core.tenant.TenantAccess;
import com.bizos.core.tenant.TenantPermission;

import com.bizos.core.product.ProductAccess;
import com.bizos.core.product.api.dto.ProductResponse;
import com.bizos.core.product.domain.model.PlatformProduct;
import com.bizos.core.product.domain.model.TenantProduct;
import com.bizos.core.product.domain.repository.PlatformProductRepository;
import com.bizos.core.product.domain.repository.TenantProductRepository;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TenantProductService {

    private final TenantAccess tenantAccess;

    private final ProductAccess productAccess;

    private final PlatformProductRepository productRepository;

    private final TenantProductRepository tenantProductRepository;

    private final boolean selfServiceActivationEnabled;

    public TenantProductService(
            TenantAccess tenantAccess,

            ProductAccess productAccess,

            PlatformProductRepository productRepository,

            TenantProductRepository tenantProductRepository,

            @Value("${BIZOS_PRODUCTS_SELF_SERVICE_ACTIVATION_ENABLED:false}")
            boolean selfServiceActivationEnabled
    ) {

        this.tenantAccess = tenantAccess;

        this.productAccess = productAccess;

        this.productRepository = productRepository;

        this.tenantProductRepository = tenantProductRepository;

        this.selfServiceActivationEnabled =
                selfServiceActivationEnabled;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getProducts(
            String tenantPublicId
    ) {

        var context = tenantAccess.requireRead(
                tenantPublicId,

                TenantPermission.PRODUCT_READ
        );

        Map<Long, TenantProduct> activatedProducts =
                tenantProductRepository
                        .findAllByTenantId(context.tenantId())
                        .stream()
                        .filter(TenantProduct::isActive)
                        .collect(Collectors.toMap(
                                item -> item.getProduct().getId(),

                                Function.identity()
                        ));

        return productRepository
                .findAllByStatusOrderByIdAsc(
                        PlatformProduct.Status.ACTIVE
                )
                .stream()
                .map(product -> toResponse(
                        product,

                        activatedProducts.get(product.getId())
                ))
                .toList();
    }

    @Transactional
    public ProductResponse activateProduct(
            String tenantPublicId,

            String productCode
    ) {

        var context = tenantAccess.requireWrite(
                tenantPublicId,

                TenantPermission.PRODUCT_ACTIVATE
        );

        if (!selfServiceActivationEnabled) {

            throw new BusinessException(
                    ErrorCode.FORBIDDEN,

                    "Self-service product activation is disabled"
            );
        }

        PlatformProduct product = productRepository
                .findByCodeAndStatus(
                        productCode,

                        PlatformProduct.Status.ACTIVE
                )
                .orElseThrow(() ->
                        new BusinessException(
                                ErrorCode.RESOURCE_NOT_FOUND,

                                "Product not found"
                        )
                );

        var existing = tenantProductRepository
                .findByTenantIdAndProduct_Code(
                        context.tenantId(),

                        productCode
                );

        if (existing.isPresent()) {

            TenantProduct tenantProduct = existing.get();

            if (!tenantProduct.isActive()) {

                throw new BusinessException(
                        ErrorCode.CONFLICT,

                        "Product activation is disabled"
                );
            }

            return toResponse(
                    product,

                    tenantProduct
            );
        }

        TenantProduct tenantProduct =
                tenantProductRepository.save(
                        TenantProduct.activate(
                                context.tenantId(),

                                product
                        )
                );

        return toResponse(
                product,

                tenantProduct
        );
    }

    @Transactional(readOnly = true)
    public void checkAccess(
            String tenantPublicId,

            String productCode
    ) {

        productAccess.requireRead(
                tenantPublicId,

                productCode,

                TenantPermission.PRODUCT_READ
        );
    }

    private ProductResponse toResponse(
            PlatformProduct product,

            TenantProduct tenantProduct
    ) {

        boolean activated = tenantProduct != null
                && tenantProduct.isActive();

        return new ProductResponse(
                product.getCode(),

                product.getName(),

                activated,

                activated
                        ? tenantProduct.getActivatedAt()
                        : null
        );
    }
}