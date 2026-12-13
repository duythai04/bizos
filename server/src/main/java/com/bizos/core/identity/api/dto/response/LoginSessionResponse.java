package com.bizos.core.identity.api.dto.response;

import com.bizos.core.identity.domain.model.UserSession;

import java.time.Instant;
import java.util.Objects;

public record LoginSessionResponse(

        String publicId,

        Instant expiresAt

) {

    public static LoginSessionResponse from(UserSession session) {
        Objects.requireNonNull(session, "Session must not be null");

        return new LoginSessionResponse(
                session.getPublicId(),
                session.getExpiresAt()
        );
    }
}