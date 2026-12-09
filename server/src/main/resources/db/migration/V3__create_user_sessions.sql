CREATE TABLE user_sessions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    public_id CHAR(36) NOT NULL,
    user_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    ip_address VARCHAR(45) NULL,
    user_agent VARCHAR(512) NULL,
    last_activity_at DATETIME(6) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(6),
    expires_at DATETIME(6) NOT NULL,
    revoked_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(6),

    CONSTRAINT pk_user_sessions
        PRIMARY KEY (id),

    CONSTRAINT uk_user_sessions_public_id
        UNIQUE (public_id),

    CONSTRAINT fk_user_sessions_user
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE CASCADE,

    CONSTRAINT chk_user_sessions_status
        CHECK (
            status IN (
                'ACTIVE',
                'REVOKED',
                'EXPIRED'
            )
        ),

    CONSTRAINT chk_user_sessions_expiration
        CHECK (expires_at > created_at),

    CONSTRAINT chk_user_sessions_revoked
        CHECK (
            (status = 'REVOKED' AND revoked_at IS NOT NULL)
            OR
            (status <> 'REVOKED' AND revoked_at IS NULL)
        ),

    INDEX idx_user_sessions_user_status (user_id, status),
    INDEX idx_user_sessions_expires_at (expires_at)

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_as_ci;