package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.IssuedRefreshToken;
import com.bizos.core.identity.domain.model.RefreshToken;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.domain.repository.RefreshTokenRepository;
import com.bizos.core.identity.infrastructure.config.RefreshTokenProperties;
import com.bizos.core.identity.infrastructure.token.SecureTokenGenerator;
import com.bizos.core.identity.infrastructure.token.TokenHasher;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Objects;

@Service
public class RefreshTokenIssuanceService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final SecureTokenGenerator tokenGenerator;
    private final TokenHasher tokenHasher;
    private final RefreshTokenProperties properties;

    public RefreshTokenIssuanceService(
            RefreshTokenRepository refreshTokenRepository,
            SecureTokenGenerator tokenGenerator,
            TokenHasher tokenHasher,
            RefreshTokenProperties properties
    ) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.tokenGenerator = tokenGenerator;
        this.tokenHasher = tokenHasher;
        this.properties = properties;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public IssuedRefreshToken issueInitialToken(
            UserSession session
    ) {
        validateSession(session);

        if (refreshTokenRepository.existsBySessionId(
                session.getId()
        )) {
            throw new IllegalStateException(
                    "Session already has a refresh token"
            );
        }

        Instant now = Instant.now();

        Instant configuredExpiration = now.plus(
                properties.ttl()
        );

        Instant expiresAt =
                configuredExpiration.isBefore(
                        session.getExpiresAt()
                )
                        ? configuredExpiration
                        : session.getExpiresAt();

        if (!expiresAt.isAfter(now)) {
            throw new IllegalStateException(
                    "Refresh token expiration must be in the future"
            );
        }

        String rawToken = tokenGenerator.generate();

        IssuedRefreshToken issuedToken =
                new IssuedRefreshToken(
                        rawToken,
                        expiresAt
                );

        String tokenHash = tokenHasher.hash(rawToken);

        RefreshToken refreshToken = RefreshToken.create(
                session,
                tokenHash,
                null,
                expiresAt
        );

        refreshTokenRepository.save(refreshToken);

        return issuedToken;
    }

    private void validateSession(UserSession session) {
        Objects.requireNonNull(
                session,
                "Session must not be null"
        );

        if (session.getId() == null) {
            throw new IllegalStateException(
                    "Session must be persisted"
            );
        }

        if (!session.isActive()) {
            throw new IllegalStateException(
                    "Session is not active"
            );
        }

        User user = session.getUser();

        if (user == null || user.getId() == null) {
            throw new IllegalStateException(
                    "Session owner must be persisted"
            );
        }

        if (!user.canLogin()) {
            throw new IllegalStateException(
                    "Session owner is not eligible to authenticate"
            );
        }
    }
}