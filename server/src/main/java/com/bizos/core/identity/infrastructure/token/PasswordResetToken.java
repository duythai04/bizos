package com.bizos.core.identity.infrastructure.token;

import java.time.Instant;

public record PasswordResetToken(
        String userPublicId,
        String email,
        String fullName,
        String rawToken,
        Instant expiresAt
) {

    @Override
    public String toString() {
        return "PasswordResetToken[REDACTED]";
    }
}