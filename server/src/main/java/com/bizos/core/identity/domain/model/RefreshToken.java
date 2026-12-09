package com.bizos.core.identity.domain.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Objects;

@Getter
@Entity
@Table(name = "refresh_tokens")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private UserSession session;

    @Column(name = "token_hash", nullable = false,
            unique = true, length = 64,
            columnDefinition = "CHAR(64)")
    private String tokenHash;

    @Column(name = "parent_token_id", unique = true)
    private Long parentTokenId;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "used_at")
    private Instant usedAt;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public static RefreshToken create(
            UserSession session,
            String tokenHash,
            Long parentTokenId,
            Instant expiresAt
    ) {
        Instant now = Instant.now();

        if (!session.isActive()) {
            throw new IllegalStateException(
                    "Session is not active"
            );
        }

        if (!expiresAt.isAfter(now)
                || expiresAt.isAfter(session.getExpiresAt())) {
            throw new IllegalArgumentException(
                    "Invalid token expiration"
            );
        }

        RefreshToken token = new RefreshToken();

        token.session = session;
        token.tokenHash = Objects.requireNonNull(tokenHash);
        token.parentTokenId = parentTokenId;
        token.expiresAt = expiresAt;
        token.createdAt = now;

        return token;
    }

    public boolean isExpired() {
        return !expiresAt.isAfter(Instant.now());
    }

    public boolean isUsed() {
        return usedAt != null;
    }

    public boolean isRevoked() {
        return revokedAt != null;
    }

    public boolean isValid() {
        return !isExpired()
                && !isUsed()
                && !isRevoked()
                && session.isActive();
    }

    public void markAsUsed() {
        if (!isValid()) {
            throw new IllegalStateException(
                    "Refresh token is not valid"
            );
        }

        usedAt = Instant.now();
    }

    public void revoke() {
        if (!isRevoked()) {
            revokedAt = Instant.now();
        }
    }
}