package com.bizos.core.identity.domain.model;

import com.bizos.core.identity.domain.enums.TokenType;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Objects;

@Getter
@Entity
@Table(name = "user_action_tokens")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserActionToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "token_hash", nullable = false,
            unique = true, length = 64,
            columnDefinition = "CHAR(64)")
    private String tokenHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "token_type", nullable = false,
            length = 30, columnDefinition = "VARCHAR(30)")
    private TokenType tokenType;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "used_at")
    private Instant usedAt;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public static UserActionToken create(
            User user,
            String tokenHash,
            TokenType tokenType,
            Instant expiresAt
    ) {
        Instant now = Instant.now();

        if (!expiresAt.isAfter(now)) {
            throw new IllegalArgumentException(
                    "Token expiration must be in the future"
            );
        }

        UserActionToken token = new UserActionToken();

        token.user = Objects.requireNonNull(user);
        token.tokenHash = Objects.requireNonNull(tokenHash);
        token.tokenType = Objects.requireNonNull(tokenType);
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
                && !isRevoked();
    }

    public void markAsUsed() {
        if (!isValid()) {
            throw new IllegalStateException(
                    "Action token is not valid"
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