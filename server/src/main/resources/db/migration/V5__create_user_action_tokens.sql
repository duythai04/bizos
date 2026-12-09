CREATE TABLE user_action_tokens (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    token_hash CHAR(64)
        CHARACTER SET ascii
        COLLATE ascii_bin
        NOT NULL,
    token_type VARCHAR(30) NOT NULL,
    expires_at DATETIME(6) NOT NULL,
    used_at DATETIME(6) NULL,
    revoked_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(6),

    CONSTRAINT pk_user_action_tokens
        PRIMARY KEY (id),

    CONSTRAINT uk_user_action_tokens_hash
        UNIQUE (token_hash),

    CONSTRAINT fk_user_action_tokens_user
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE CASCADE,

    CONSTRAINT chk_user_action_tokens_type
        CHECK (
            token_type IN (
                'EMAIL_VERIFICATION',
                'PASSWORD_RESET'
            )
        ),

    CONSTRAINT chk_user_action_tokens_expiration
        CHECK (expires_at > created_at),

    INDEX idx_user_action_tokens_user_type (
        user_id,
        token_type
    ),

    INDEX idx_user_action_tokens_expires_at (
        expires_at
    )

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_as_ci;