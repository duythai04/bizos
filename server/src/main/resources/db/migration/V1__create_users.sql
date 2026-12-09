CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    public_id CHAR(36) NOT NULL,
    email VARCHAR(254) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20) NULL,
    avatar_url VARCHAR(500) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    email_verified_at DATETIME(6) NULL,
    last_login_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),
    version BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT pk_users
        PRIMARY KEY (id),

    CONSTRAINT uk_users_public_id
        UNIQUE (public_id),

    CONSTRAINT uk_users_email
        UNIQUE (email),

    CONSTRAINT chk_users_status
        CHECK (
            status IN (
                'PENDING_VERIFICATION',
                'ACTIVE',
                'SUSPENDED',
                'DISABLED'
            )
        ),

    CONSTRAINT chk_users_active_verified
        CHECK (
            status <> 'ACTIVE'
            OR email_verified_at IS NOT NULL
        ),

    CONSTRAINT chk_users_version
        CHECK (version >= 0),

    INDEX idx_users_status (status),
    INDEX idx_users_created_at (created_at)

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_as_ci;