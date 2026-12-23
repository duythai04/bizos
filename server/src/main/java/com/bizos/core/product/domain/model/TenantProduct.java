package com.bizos.core.product.domain.model;

import jakarta.persistence.*;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Objects;

@Getter
@Entity
@Table(
        name = "tenant_products",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_tenant_products_tenant_product",
                        columnNames = {
                                "tenant_id",
                                "product_id"
                        }
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TenantProduct {

    public enum Status {

        ACTIVE,

        DISABLED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
            name = "tenant_id",
            nullable = false,
            updatable = false
    )
    private Long tenantId;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "product_id",
            nullable = false,
            updatable = false
    )
    private PlatformProduct product;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30,
            columnDefinition = "VARCHAR(30)"
    )
    private Status status;

    @Column(
            name = "activated_at",
            nullable = false,
            updatable = false
    )
    private Instant activatedAt;

    @Version
    @Column(nullable = false)
    private Long version;

    public static TenantProduct activate(
            Long tenantId,

            PlatformProduct product
    ) {

        if (tenantId == null || tenantId <= 0) {

            throw new IllegalArgumentException(
                    "Invalid tenant ID"
            );
        }

        Objects.requireNonNull(product);

        if (!product.isActive()) {

            throw new IllegalStateException(
                    "Product is not active"
            );
        }

        TenantProduct tenantProduct = new TenantProduct();

        tenantProduct.tenantId = tenantId;

        tenantProduct.product = product;

        tenantProduct.status = Status.ACTIVE;

        tenantProduct.activatedAt = Instant.now()
                .truncatedTo(ChronoUnit.MICROS);

        return tenantProduct;
    }

    public boolean isActive() {

        return status == Status.ACTIVE
                && product.isActive();
    }
}