package com.bizos.core.identity.api.dto.response;

import java.time.Instant;

public record RegisterResponse(
        String publicId,
        String fullName,
        String email,
        String status,
        boolean emailVerified,
        Instant createdAt
) {
}