package com.bizos.core.identity.api.dto.response;

import com.bizos.core.identity.domain.enums.SessionStatus;
import com.bizos.core.identity.domain.model.UserSession;

import java.time.Instant;

public record SessionResponse(
        String publicId,
        String ipAddress,
        String userAgent,
        SessionStatus status,
        boolean current,
        Instant createdAt,
        Instant lastActivityAt,
        Instant expiresAt
) {
    public static SessionResponse from(
            UserSession session,
            String currentSessionPublicId
    ) {
        return new SessionResponse(
                session.getPublicId(),
                session.getIpAddress(),
                session.getUserAgent(),
                session.getStatus(),
                session.getPublicId().equals(currentSessionPublicId),
                session.getCreatedAt(),
                session.getLastActivityAt(),
                session.getExpiresAt()
        );
    }
}