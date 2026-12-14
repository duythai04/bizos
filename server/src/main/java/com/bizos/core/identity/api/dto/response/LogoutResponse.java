package com.bizos.core.identity.api.dto.response;

public record LogoutResponse(
        boolean loggedOut
) {
    public static LogoutResponse success() {
        return new LogoutResponse(true);
    }
}