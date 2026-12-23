CREATE TABLE tenant_products (
    id BIGINT NOT NULL AUTO_INCREMENT,

    tenant_id BIGINT NOT NULL,

    product_id BIGINT NOT NULL,

    status VARCHAR(30) NOT NULL,

    activated_at DATETIME(6) NOT NULL,

    version BIGINT NOT NULL DEFAULT 0,

    PRIMARY KEY (id),

    CONSTRAINT uk_tenant_products_tenant_product
        UNIQUE (tenant_id, product_id),

    CONSTRAINT fk_tenant_products_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),

    CONSTRAINT fk_tenant_products_product
        FOREIGN KEY (product_id)
        REFERENCES platform_products (id),

    CONSTRAINT chk_tenant_products_status
        CHECK (status IN ('ACTIVE', 'DISABLED')),

    INDEX idx_tenant_products_tenant_status
        (tenant_id, status)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;
