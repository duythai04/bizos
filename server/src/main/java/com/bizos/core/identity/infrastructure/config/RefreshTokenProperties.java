package com.bizos.core.identity.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

@ConfigurationProperties(prefix = "bizos.security.refresh-token")
public record RefreshTokenProperties(
        Duration ttl,
        String cookieName,
        String cookiePath
) {
    public RefreshTokenProperties {
        if (ttl == null
                || ttl.isNegative()
                || ttl.isZero()
                || ttl.compareTo(Duration.ofDays(30)) > 0) {
            throw new IllegalArgumentException(
                    "Invalid refresh token lifetime"
            );
        }

        if (cookieName == null || cookieName.isBlank()) {
            throw new IllegalArgumentException(
                    "Refresh token cookie name is required"
            );
        }

        if (cookiePath == null || !cookiePath.startsWith("/")) {
            throw new IllegalArgumentException(
                    "Invalid refresh token cookie path"
            );
        }
    }
}