package com.bizos.core.identity.infrastructure.config;

import com.bizos.shared.ratelimit.model.RateLimitRule;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.Objects;

@ConfigurationProperties(
        prefix = "bizos.security.rate-limit.change-password"
)
public record ChangePasswordRateLimitProperties(

        RateLimitRule account,

        RateLimitRule ip

) {

    public ChangePasswordRateLimitProperties {

        Objects.requireNonNull(account);

        Objects.requireNonNull(ip);
    }
}