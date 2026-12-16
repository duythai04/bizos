package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.enums.TokenType;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserActionToken;
import com.bizos.core.identity.domain.repository.UserActionTokenRepository;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.config.PasswordResetProperties;
import com.bizos.core.identity.infrastructure.token.PasswordResetToken;
import com.bizos.core.identity.infrastructure.token.SecureTokenGenerator;
import com.bizos.core.identity.infrastructure.token.TokenHasher;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

@Service
public class PasswordResetTokenService {

    private final UserRepository userRepository;
    private final UserCredentialRepository credentialRepository;
    private final UserActionTokenRepository tokenRepository;
    private final SecureTokenGenerator tokenGenerator;
    private final TokenHasher tokenHasher;
    private final PasswordResetProperties properties;

    public PasswordResetTokenService(
            UserRepository userRepository,
            UserCredentialRepository credentialRepository,
            UserActionTokenRepository tokenRepository,
            SecureTokenGenerator tokenGenerator,
            TokenHasher tokenHasher,
            PasswordResetProperties properties
    ) {
        this.userRepository = userRepository;
        this.credentialRepository = credentialRepository;
        this.tokenRepository = tokenRepository;
        this.tokenGenerator = tokenGenerator;
        this.tokenHasher = tokenHasher;
        this.properties = properties;
    }

    @Transactional
    public Optional<PasswordResetToken> issueToken(Long userId) {

        Optional<User> optionalUser =
                userRepository.findByIdForUpdate(userId);

        if (optionalUser.isEmpty()) {
            return Optional.empty();
        }

        User user = optionalUser.get();

        if (!user.canLogin()) {
            return Optional.empty();
        }

        if (credentialRepository
                .findByUserIdForUpdate(userId)
                .isEmpty()) {
            return Optional.empty();
        }

        tokenRepository.findUnusedTokensForUpdate(
                userId,
                TokenType.PASSWORD_RESET
        ).forEach(UserActionToken::revoke);

        String rawToken = tokenGenerator.generate();

        String tokenHash = tokenHasher.hash(rawToken);

        Instant expiresAt = Instant.now()
                .plus(properties.ttl());

        UserActionToken token = UserActionToken.create(
                user,
                tokenHash,
                TokenType.PASSWORD_RESET,
                expiresAt
        );

        tokenRepository.save(token);

        return Optional.of(
                new PasswordResetToken(
                        user.getPublicId(),
                        user.getEmail(),
                        user.getFullName(),
                        rawToken,
                        expiresAt
                )
        );
    }
}