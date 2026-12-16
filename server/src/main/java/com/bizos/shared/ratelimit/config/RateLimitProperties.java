package com.bizos.shared.ratelimit.config;

import com.bizos.shared.ratelimit.model.RateLimitRule;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.Objects;

@ConfigurationProperties(
        prefix = "bizos.security.rate-limit"
)
public record RateLimitProperties(

        String keyPrefix,
        String secret,

        RateLimitRule registrationIp,
        RateLimitRule resendIp,
        RateLimitRule resendEmail,
        RateLimitRule resendCooldown,
        RateLimitRule verificationIp,

        RateLimitRule loginIp,
        RateLimitRule loginEmail,
        RateLimitRule loginIpEmail,

        RateLimitRule forgotPasswordIp,
        RateLimitRule forgotPasswordEmail,
        RateLimitRule forgotPasswordCooldown,
        RateLimitRule resetPasswordIp

) {

    public RateLimitProperties {

        if (keyPrefix == null
                || !keyPrefix.matches("[a-zA-Z0-9:_-]+")) {

            throw new IllegalArgumentException(
                    "Invalid rate limit key prefix"
            );
        }

        if (secret == null
                || !secret.matches("[a-fA-F0-9]{64}")) {

            throw new IllegalArgumentException(
                    "Rate limit secret must contain 64 hexadecimal characters"
            );
        }

        Objects.requireNonNull(registrationIp);
        Objects.requireNonNull(resendIp);
        Objects.requireNonNull(resendEmail);
        Objects.requireNonNull(resendCooldown);
        Objects.requireNonNull(verificationIp);

        Objects.requireNonNull(loginIp);
        Objects.requireNonNull(loginEmail);
        Objects.requireNonNull(loginIpEmail);

        Objects.requireNonNull(forgotPasswordIp);
        Objects.requireNonNull(forgotPasswordEmail);
        Objects.requireNonNull(forgotPasswordCooldown);
        Objects.requireNonNull(resetPasswordIp);

        if (resendCooldown.limit() != 1) {
            throw new IllegalArgumentException(
                    "Resend cooldown limit must be one"
            );
        }

        if (forgotPasswordCooldown.limit() != 1) {
            throw new IllegalArgumentException(
                    "Forgot password cooldown limit must be one"
            );
        }
    }

    @Override
    public String toString() {
        return "RateLimitProperties[keyPrefix="
                + keyPrefix
                + ", secret=REDACTED]";
    }
}