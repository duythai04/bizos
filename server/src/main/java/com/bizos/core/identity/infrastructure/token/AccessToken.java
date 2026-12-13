package com.bizos.core.identity.infrastructure.token;

import java.time.Instant;

public record AccessToken(

        String value,

        String tokenType,

        long expiresIn,

        Instant expiresAt

) {

    @Override
    public String toString() {
        return "AccessToken[REDACTED]";
    }
}