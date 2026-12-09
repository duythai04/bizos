CREATE TABLE refresh_tokens (
    id BIGINT NOT NULL AUTO_INCREMENT,
    session_id BIGINT NOT NULL,
    token_hash CHAR(64)
        CHARACTER SET ascii
        COLLATE ascii_bin
        NOT NULL,
    parent_token_id BIGINT NULL,
    expires_at DATETIME(6) NOT NULL,
    used_at DATETIME(6) NULL,
    revoked_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(6),

    CONSTRAINT pk_refresh_tokens
        PRIMARY KEY (id),

    CONSTRAINT uk_refresh_tokens_hash
        UNIQUE (token_hash),

    CONSTRAINT uk_refresh_tokens_parent
        UNIQUE (parent_token_id),

    CONSTRAINT uk_refresh_tokens_session_id
        UNIQUE (session_id, id),

    CONSTRAINT fk_refresh_tokens_session
        FOREIGN KEY (session_id)
        REFERENCES user_sessions (id)
        ON DELETE CASCADE,

    CONSTRAINT fk_refresh_tokens_parent
        FOREIGN KEY (session_id, parent_token_id)
        REFERENCES refresh_tokens (session_id, id),

    CONSTRAINT chk_refresh_tokens_expiration
        CHECK (expires_at > created_at),

    INDEX idx_refresh_tokens_session (session_id),
    INDEX idx_refresh_tokens_expires_at (expires_at)

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_as_ci;