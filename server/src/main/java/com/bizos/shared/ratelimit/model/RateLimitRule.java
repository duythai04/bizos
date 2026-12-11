package com.bizos.shared.ratelimit.model;

import java.time.Duration;

public record RateLimitRule(
        int limit,
        Duration window
) {

    public RateLimitRule {
        if (limit <= 0) {
            throw new IllegalArgumentException(
                    "Rate limit must be greater than zero"
            );
        }

        if (window == null
                || window.compareTo(Duration.ofSeconds(1)) < 0
                || window.compareTo(Duration.ofDays(7)) > 0) {
            throw new IllegalArgumentException(
                    "Rate limit window must be between 1 second and 7 days"
            );
        }
    }
}