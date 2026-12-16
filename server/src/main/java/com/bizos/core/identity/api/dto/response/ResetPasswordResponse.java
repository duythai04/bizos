package com.bizos.core.identity.api.dto.response;

public record ResetPasswordResponse(
        boolean passwordReset
) {

    public static ResetPasswordResponse success() {
        return new ResetPasswordResponse(true);
    }
}