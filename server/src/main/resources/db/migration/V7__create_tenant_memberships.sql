CREATE TABLE tenant_memberships (
    id BIGINT NOT NULL AUTO_INCREMENT,

    public_id CHAR(36) NOT NULL,

    tenant_id BIGINT NOT NULL,

    user_id BIGINT NOT NULL,

    role VARCHAR(30) NOT NULL,

    status VARCHAR(30) NOT NULL,

    created_at DATETIME(6) NOT NULL,

    updated_at DATETIME(6) NOT NULL,

    version BIGINT NOT NULL DEFAULT 0,

    PRIMARY KEY (id),

    CONSTRAINT uk_tenant_memberships_public_id
        UNIQUE (public_id),

    CONSTRAINT uk_tenant_memberships_tenant_user
        UNIQUE (tenant_id, user_id),

    CONSTRAINT fk_tenant_memberships_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),

    CONSTRAINT fk_tenant_memberships_user
        FOREIGN KEY (user_id)
        REFERENCES users (id),

    CONSTRAINT chk_tenant_memberships_role
        CHECK (
            role IN (
                'OWNER',
                'ADMIN',
                'MANAGER',
                'CASHIER',
                'STAFF'
            )
        ),

    CONSTRAINT chk_tenant_memberships_status
        CHECK (status IN ('ACTIVE', 'DISABLED')),

    INDEX idx_tenant_memberships_user_status
        (user_id, status),

    INDEX idx_tenant_memberships_tenant_status
        (tenant_id, status)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;