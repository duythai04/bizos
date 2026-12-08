package com.bizos.platform.health;

import java.time.Instant;

public record HealthResponse(
        boolean success,
        String application,
        String status,
        String message,
        Instant timestamp
) {
}