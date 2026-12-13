package com.bizos.core.identity.application.model;

import com.bizos.core.identity.api.dto.response.LoginResponse;

import java.util.Objects;

public record LoginResult(

        LoginResponse response,

        IssuedRefreshToken refreshToken

) {

    public LoginResult {
        Objects.requireNonNull(response);
        Objects.requireNonNull(refreshToken);
    }

    @Override
    public String toString() {
        return "LoginResult[REDACTED]";
    }
}