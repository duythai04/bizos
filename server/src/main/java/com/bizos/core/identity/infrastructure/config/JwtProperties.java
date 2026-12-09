package com.bizos.core.identity.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.core.io.Resource;

import java.time.Duration;

@ConfigurationProperties(prefix = "bizos.security.jwt")
public record JwtProperties(
        String issuer,
        String audience,
        Duration accessTokenTtl,
        Resource privateKey,
        Resource publicKey
) {
    public JwtProperties {
        if (issuer == null || issuer.isBlank()) {
            throw new IllegalArgumentException(
                    "JWT issuer is required"
            );
        }

        if (audience == null || audience.isBlank()) {
            throw new IllegalArgumentException(
                    "JWT audience is required"
            );
        }

        if (accessTokenTtl == null
                || accessTokenTtl.isZero()
                || accessTokenTtl.isNegative()
                || accessTokenTtl.compareTo(
                        Duration.ofMinutes(15)
                ) > 0) {
            throw new IllegalArgumentException(
                    "Invalid access token lifetime"
            );
        }

        if (privateKey == null || publicKey == null) {
            throw new IllegalArgumentException(
                    "JWT RSA keys are required"
            );
        }
    }
}