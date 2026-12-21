package com.bizos.core.identity.application.model;

import java.time.Instant;
import java.util.Objects;

public record PasswordChangeCredentialSnapshot(

        Long userId,

        String userPublicId,

        String sessionPublicId,

        String passwordHash,

        Instant passwordChangedAt

) {

    public PasswordChangeCredentialSnapshot {

        Objects.requireNonNull(userId);

        Objects.requireNonNull(userPublicId);

        Objects.requireNonNull(sessionPublicId);

        Objects.requireNonNull(passwordHash);

        Objects.requireNonNull(passwordChangedAt);
    }

    @Override
    public String toString() {

        return "PasswordChangeCredentialSnapshot[REDACTED]";
    }
}