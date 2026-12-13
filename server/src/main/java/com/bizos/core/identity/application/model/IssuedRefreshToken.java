package com.bizos.core.identity.application.model;

import java.time.Instant;
import java.util.Objects;

public record IssuedRefreshToken(

        String rawToken,

        Instant expiresAt

) {

    public IssuedRefreshToken {
        Objects.requireNonNull(rawToken);
        Objects.requireNonNull(expiresAt);

        if (!rawToken.matches("^[A-Za-z0-9_-]{43}$")) {
            throw new IllegalArgumentException(
                    "Invalid refresh token format"
            );
        }
    }

    @Override
    public String toString() {
        return "IssuedRefreshToken[REDACTED]";
    }
}