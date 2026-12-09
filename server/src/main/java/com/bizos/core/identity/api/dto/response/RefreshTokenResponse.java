package com.bizos.core.identity.api.dto.response;

import java.time.Instant;

public record RefreshTokenResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        Instant expiresAt
) {
}