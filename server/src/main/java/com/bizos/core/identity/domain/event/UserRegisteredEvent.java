package com.bizos.core.identity.domain.event;

import java.time.Instant;
import java.util.Objects;

public record UserRegisteredEvent(
        String userPublicId,
        String email,
        String fullName,
        String verificationToken,
        Instant tokenExpiresAt,
        Instant occurredAt
) {

    public UserRegisteredEvent {
        Objects.requireNonNull(userPublicId);
        Objects.requireNonNull(email);
        Objects.requireNonNull(fullName);
        Objects.requireNonNull(verificationToken);
        Objects.requireNonNull(tokenExpiresAt);
        Objects.requireNonNull(occurredAt);
    }

    @Override
    public String toString() {
        return "UserRegisteredEvent[REDACTED]";
    }
}