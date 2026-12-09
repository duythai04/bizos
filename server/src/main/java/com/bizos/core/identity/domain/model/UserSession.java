package com.bizos.core.identity.domain.model;

import com.bizos.core.identity.domain.enums.SessionStatus;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Getter
@Entity
@Table(name = "user_sessions")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "public_id", nullable = false,
            unique = true, updatable = false,
            length = 36, columnDefinition = "CHAR(36)")
    private String publicId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20,
            columnDefinition = "VARCHAR(20)")
    private SessionStatus status;

    @Column(name = "ip_address", length = 45)
    private String ipAddress;

    @Column(name = "user_agent", length = 512)
    private String userAgent;

    @Column(name = "last_activity_at", nullable = false)
    private Instant lastActivityAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public static UserSession create(
            User user,
            String ipAddress,
            String userAgent,
            Instant expiresAt
    ) {
        Instant now = Instant.now();

        if (!expiresAt.isAfter(now)) {
            throw new IllegalArgumentException(
                    "Session expiration must be in the future"
            );
        }

        UserSession session = new UserSession();

        session.publicId = UUID.randomUUID().toString();
        session.user = Objects.requireNonNull(user);
        session.status = SessionStatus.ACTIVE;
        session.ipAddress = ipAddress;
        session.userAgent = userAgent;
        session.createdAt = now;
        session.lastActivityAt = now;
        session.expiresAt = expiresAt;

        return session;
    }

    public boolean isExpired() {
        return !expiresAt.isAfter(Instant.now());
    }

    public boolean isActive() {
        return status == SessionStatus.ACTIVE
                && !isExpired();
    }

    public void updateActivity() {
        if (!isActive()) {
            throw new IllegalStateException(
                    "Session is not active"
            );
        }

        lastActivityAt = Instant.now();
    }

    public void revoke() {
        if (status != SessionStatus.ACTIVE) {
            return;
        }

        status = SessionStatus.REVOKED;
        revokedAt = Instant.now();
    }

    public void expire() {
        if (status == SessionStatus.ACTIVE && isExpired()) {
            status = SessionStatus.EXPIRED;
        }
    }
}