CREATE TABLE platform_products (
    id BIGINT NOT NULL AUTO_INCREMENT,

    code VARCHAR(50) NOT NULL,

    name VARCHAR(150) NOT NULL,

    status VARCHAR(30) NOT NULL,

    created_at DATETIME(6) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(6),

    PRIMARY KEY (id),

    CONSTRAINT uk_platform_products_code
        UNIQUE (code),

    CONSTRAINT chk_platform_products_status
        CHECK (status IN ('ACTIVE', 'DISABLED'))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

INSERT INTO platform_products (
    code,
    name,
    status
)
VALUES (
    'BIZCOFFEE',
    'BizCoffee',
    'ACTIVE'
);
