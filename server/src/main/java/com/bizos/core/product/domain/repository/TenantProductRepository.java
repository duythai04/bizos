package com.bizos.core.product.domain.repository;

import com.bizos.core.product.domain.model.TenantProduct;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TenantProductRepository
        extends JpaRepository<TenantProduct, Long> {

    @EntityGraph(attributePaths = "product")
    Optional<TenantProduct> findByTenantIdAndProduct_Code(
            Long tenantId,
            String code
    );

    @EntityGraph(attributePaths = "product")
    List<TenantProduct> findAllByTenantId(
            Long tenantId
    );
}