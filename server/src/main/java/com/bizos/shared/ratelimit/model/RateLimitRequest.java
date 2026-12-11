package com.bizos.shared.ratelimit.model;

import java.util.Objects;

public record RateLimitRequest(
        String key,
        RateLimitRule rule
) {

    public RateLimitRequest {
        if (key == null || key.isBlank()) {
            throw new IllegalArgumentException(
                    "Rate limit key is required"
            );
        }

        Objects.requireNonNull(rule);
    }
}