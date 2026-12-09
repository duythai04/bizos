package com.bizos.core.identity.infrastructure.token;

import java.time.Instant;

public record RefreshTokenResult(
        Status status,
        AccessToken accessToken,
        String refreshToken,
        Instant refreshTokenExpiresAt
) {
    public enum Status {
        SUCCESS,
        INVALID_TOKEN,
        TOKEN_REUSE_DETECTED
    }

    public static RefreshTokenResult success(
            AccessToken accessToken,
            String refreshToken,
            Instant expiresAt
    ) {
        return new RefreshTokenResult(
                Status.SUCCESS,
                accessToken,
                refreshToken,
                expiresAt
        );
    }

    public static RefreshTokenResult invalid() {
        return new RefreshTokenResult(
                Status.INVALID_TOKEN,
                null,
                null,
                null
        );
    }

    public static RefreshTokenResult reuseDetected() {
        return new RefreshTokenResult(
                Status.TOKEN_REUSE_DETECTED,
                null,
                null,
                null
        );
    }

    public boolean isSuccess() {
        return status == Status.SUCCESS;
    }

    @Override
    public String toString() {
        return "RefreshTokenResult[status=" + status + "]";
    }
}