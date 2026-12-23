CREATE TABLE branches (
    id BIGINT NOT NULL AUTO_INCREMENT,

    public_id CHAR(36) NOT NULL,

    tenant_id BIGINT NOT NULL,

    name VARCHAR(150) NOT NULL,

    address VARCHAR(500) NULL,

    status VARCHAR(30) NOT NULL,

    created_at DATETIME(6) NOT NULL,

    updated_at DATETIME(6) NOT NULL,

    version BIGINT NOT NULL DEFAULT 0,

    PRIMARY KEY (id),

    CONSTRAINT uk_branches_public_id
        UNIQUE (public_id),

    CONSTRAINT fk_branches_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),

    CONSTRAINT chk_branches_status
        CHECK (status IN ('ACTIVE', 'DISABLED')),

    INDEX idx_branches_tenant_status
        (tenant_id, status)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;
