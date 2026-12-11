package com.bizos.core.identity.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

@ConfigurationProperties(prefix = "bizos.security.email-verification")
public record EmailVerificationProperties(
        Duration ttl,
        Duration resendCooldown
) {

    public EmailVerificationProperties {
        if (ttl == null
                || ttl.isNegative()
                || ttl.isZero()
                || ttl.compareTo(Duration.ofHours(24)) > 0) {
            throw new IllegalArgumentException(
                    "Email verification TTL must be between 0 and 24 hours"
            );
        }

        if (resendCooldown == null
                || resendCooldown.compareTo(Duration.ofSeconds(60)) < 0
                || resendCooldown.compareTo(ttl) >= 0) {
            throw new IllegalArgumentException(
                    "Invalid email verification resend cooldown"
            );
        }
    }
}