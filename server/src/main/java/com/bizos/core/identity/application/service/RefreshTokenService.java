package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.model.RefreshToken;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.domain.repository.RefreshTokenRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;
import com.bizos.core.identity.infrastructure.config.RefreshTokenProperties;
import com.bizos.core.identity.infrastructure.token.JwtTokenService;
import com.bizos.core.identity.infrastructure.token.RefreshTokenResult;
import com.bizos.core.identity.infrastructure.token.SecureTokenGenerator;
import com.bizos.core.identity.infrastructure.token.TokenHasher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Objects;
import java.util.regex.Pattern;

@Service
public class RefreshTokenService {

    private static final Pattern TOKEN_PATTERN =
            Pattern.compile("[A-Za-z0-9_-]{43}");

    private final UserRepository userRepository;
    private final UserSessionRepository sessionRepository;
    private final RefreshTokenRepository tokenRepository;
    private final SecureTokenGenerator tokenGenerator;
    private final TokenHasher tokenHasher;
    private final JwtTokenService jwtTokenService;
    private final RefreshTokenProperties properties;

    public RefreshTokenService(
            UserRepository userRepository,
            UserSessionRepository sessionRepository,
            RefreshTokenRepository tokenRepository,
            SecureTokenGenerator tokenGenerator,
            TokenHasher tokenHasher,
            JwtTokenService jwtTokenService,
            RefreshTokenProperties properties
    ) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.tokenRepository = tokenRepository;
        this.tokenGenerator = tokenGenerator;
        this.tokenHasher = tokenHasher;
        this.jwtTokenService = jwtTokenService;
        this.properties = properties;
    }

    @Transactional
    public RefreshTokenResult rotate(String rawToken) {

        if (rawToken == null
                || !TOKEN_PATTERN.matcher(rawToken).matches()) {
            return RefreshTokenResult.invalid();
        }

        String tokenHash = tokenHasher.hash(rawToken);

        var userId = tokenRepository
                .findUserIdByTokenHash(tokenHash);

        var sessionId = tokenRepository
                .findSessionIdByTokenHash(tokenHash);

        if (userId.isEmpty() || sessionId.isEmpty()) {
            return RefreshTokenResult.invalid();
        }

        var userOptional = userRepository
                .findByIdForUpdate(userId.get());

        if (userOptional.isEmpty()) {
            return RefreshTokenResult.invalid();
        }

        User user = userOptional.get();

        var sessionOptional = sessionRepository
                .findByIdForUpdate(sessionId.get());

        if (sessionOptional.isEmpty()) {
            return RefreshTokenResult.invalid();
        }

        UserSession session = sessionOptional.get();

        if (!Objects.equals(
                session.getUser().getId(),
                user.getId()
        )) {
            return RefreshTokenResult.invalid();
        }

        var tokenOptional = tokenRepository
                .findByTokenHashForUpdate(tokenHash);

        if (tokenOptional.isEmpty()) {
            return RefreshTokenResult.invalid();
        }

        RefreshToken currentToken = tokenOptional.get();

        if (!Objects.equals(
                currentToken.getSession().getId(),
                session.getId()
        )) {
            return RefreshTokenResult.invalid();
        }

        if (currentToken.isUsed()) {
            revokeSession(session);

            return RefreshTokenResult.reuseDetected();
        }

        if (!user.canLogin()
                || !session.isActive()
                || !currentToken.isValid()) {
            return RefreshTokenResult.invalid();
        }

        Instant now = Instant.now();

        Instant expiresAt = now.plus(properties.ttl());

        if (expiresAt.isAfter(session.getExpiresAt())) {
            expiresAt = session.getExpiresAt();
        }

        if (!expiresAt.isAfter(now)) {
            return RefreshTokenResult.invalid();
        }

        currentToken.markAsUsed();

        session.updateActivity();

        String newRawToken = tokenGenerator.generate();

        RefreshToken newToken = RefreshToken.create(
                session,
                tokenHasher.hash(newRawToken),
                currentToken.getId(),
                expiresAt
        );

        tokenRepository.save(newToken);

        var accessToken = jwtTokenService.generate(
                user,
                session
        );

        return RefreshTokenResult.success(
                accessToken,
                newRawToken,
                expiresAt
        );
    }

    private void revokeSession(UserSession session) {

        session.revoke();

        var tokens = tokenRepository
                .findAllBySessionIdAndRevokedAtIsNull(
                        session.getId()
                );

        tokens.forEach(RefreshToken::revoke);
    }
}