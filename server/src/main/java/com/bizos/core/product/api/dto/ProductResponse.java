package com.bizos.core.product.api.dto;

import java.time.Instant;

public record ProductResponse(
        String code,

        String name,

        boolean activated,

        Instant activatedAt
) {
}