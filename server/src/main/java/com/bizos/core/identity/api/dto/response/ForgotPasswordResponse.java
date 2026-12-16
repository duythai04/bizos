package com.bizos.core.identity.api.dto.response;

public record ForgotPasswordResponse(
        boolean accepted
) {

    public static ForgotPasswordResponse success() {
        return new ForgotPasswordResponse(true);
    }
}