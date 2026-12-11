package com.bizos.core.identity.api.dto.response;

public record ResendVerificationResponse(
        boolean accepted
) {

    public static ResendVerificationResponse success() {
        return new ResendVerificationResponse(true);
    }
}