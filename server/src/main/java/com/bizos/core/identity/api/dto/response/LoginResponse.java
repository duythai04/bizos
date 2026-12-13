package com.bizos.core.identity.api.dto.response;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.infrastructure.token.AccessToken;

import java.util.Objects;

public record LoginResponse(

        String accessToken,

        String tokenType,

        long expiresIn,

        LoginUserResponse user,

        LoginSessionResponse session

) {

    public static LoginResponse from(
            AccessToken accessToken,
            User user,
            UserSession session
    ) {
        Objects.requireNonNull(accessToken, "Access token must not be null");
        Objects.requireNonNull(user, "User must not be null");
        Objects.requireNonNull(session, "Session must not be null");

        return new LoginResponse(
                accessToken.value(),
                accessToken.tokenType(),
                accessToken.expiresIn(),
                LoginUserResponse.from(user),
                LoginSessionResponse.from(session)
        );
    }

    @Override
    public String toString() {
        return "LoginResponse[REDACTED]";
    }
}