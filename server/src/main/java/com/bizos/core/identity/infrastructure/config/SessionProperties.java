package com.bizos.core.identity.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

@ConfigurationProperties(prefix = "bizos.security.session")
public record SessionProperties(
        Duration ttl
) {

    private static final Duration MAX_TTL =
            Duration.ofDays(30);

    public SessionProperties {
        if (ttl == null || ttl.isZero() || ttl.isNegative()) {
            throw new IllegalArgumentException(
                    "Session TTL must be positive"
            );
        }

        if (ttl.compareTo(MAX_TTL) > 0) {
            throw new IllegalArgumentException(
                    "Session TTL must not exceed 30 days"
            );
        }
    }
}