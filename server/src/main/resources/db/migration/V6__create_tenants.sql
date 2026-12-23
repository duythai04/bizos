CREATE TABLE tenants (
    id BIGINT NOT NULL AUTO_INCREMENT,

    public_id CHAR(36) NOT NULL,

    name VARCHAR(150) NOT NULL,

    status VARCHAR(30) NOT NULL,

    created_at DATETIME(6) NOT NULL,

    updated_at DATETIME(6) NOT NULL,

    version BIGINT NOT NULL DEFAULT 0,

    PRIMARY KEY (id),

    CONSTRAINT uk_tenants_public_id
        UNIQUE (public_id),

    CONSTRAINT chk_tenants_status
        CHECK (status IN ('ACTIVE', 'SUSPENDED')),

    INDEX idx_tenants_status (status)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;