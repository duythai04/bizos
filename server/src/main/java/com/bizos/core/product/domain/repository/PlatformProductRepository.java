
package com.bizos.core.product.domain.repository;

import com.bizos.core.product.domain.model.PlatformProduct;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlatformProductRepository
        extends JpaRepository<PlatformProduct, Long> {

    Optional<PlatformProduct> findByCodeAndStatus(
            String code,
            PlatformProduct.Status status
    );

    List<PlatformProduct> findAllByStatusOrderByIdAsc(
            PlatformProduct.Status status
    );
}