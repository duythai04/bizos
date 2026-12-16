package com.bizos.core.identity.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;
import java.util.Objects;

@ConfigurationProperties(
        prefix = "bizos.security.password-reset"
)
public record PasswordResetProperties(

        Duration ttl,

        Duration resendCooldown

) {

    public PasswordResetProperties {

        Objects.requireNonNull(ttl, "Password reset TTL is required");

        Objects.requireNonNull(
                resendCooldown,
                "Password reset cooldown is required"
        );

        if (ttl.isNegative()
                || ttl.isZero()
                || ttl.compareTo(Duration.ofMinutes(15)) > 0) {

            throw new IllegalArgumentException(
                    "Password reset TTL must be between 0 and 15 minutes"
            );
        }

        if (resendCooldown.compareTo(
                Duration.ofSeconds(60)
        ) < 0) {

            throw new IllegalArgumentException(
                    "Password reset cooldown must be at least 60 seconds"
            );
        }

        if (resendCooldown.compareTo(ttl) >= 0) {

            throw new IllegalArgumentException(
                    "Password reset cooldown must be shorter than TTL"
            );
        }
    }
}