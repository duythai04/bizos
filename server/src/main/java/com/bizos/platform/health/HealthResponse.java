package com.bizos.platform.health;

public record HealthResponse(
        String application,
        String status
) {
}