package com.bizos.core.identity.application.model;

import java.time.Instant;
import java.util.Objects;

public record AuthenticatedCredential(

        Long userId,

        String userPublicId,

        String passwordHash,

        Instant passwordChangedAt

) {

    public AuthenticatedCredential {
        Objects.requireNonNull(userId);
        Objects.requireNonNull(userPublicId);
        Objects.requireNonNull(passwordHash);
        Objects.requireNonNull(passwordChangedAt);
    }

    @Override
    public String toString() {
        return "AuthenticatedCredential[REDACTED]";
    }
}