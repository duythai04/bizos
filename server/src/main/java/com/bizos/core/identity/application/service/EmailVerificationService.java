package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.enums.TokenType;
import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserActionToken;
import com.bizos.core.identity.domain.repository.UserActionTokenRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.config.EmailVerificationProperties;
import com.bizos.core.identity.infrastructure.token.EmailVerificationResult;
import com.bizos.core.identity.infrastructure.token.EmailVerificationToken;
import com.bizos.core.identity.infrastructure.token.SecureTokenGenerator;
import com.bizos.core.identity.infrastructure.token.TokenHasher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class EmailVerificationService {

    private static final Pattern TOKEN_PATTERN =
            Pattern.compile("[A-Za-z0-9_-]{43}");

    private final UserRepository userRepository;
    private final UserActionTokenRepository tokenRepository;
    private final SecureTokenGenerator tokenGenerator;
    private final TokenHasher tokenHasher;
    private final EmailVerificationProperties properties;

    public EmailVerificationService(
            UserRepository userRepository,
            UserActionTokenRepository tokenRepository,
            SecureTokenGenerator tokenGenerator,
            TokenHasher tokenHasher,
            EmailVerificationProperties properties
    ) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.tokenGenerator = tokenGenerator;
        this.tokenHasher = tokenHasher;
        this.properties = properties;
    }

    @Transactional
    public Optional<EmailVerificationToken> issueToken(Long userId) {

        Optional<User> optionalUser =
                userRepository.findByIdForUpdate(userId);

        if (optionalUser.isEmpty()) {
            return Optional.empty();
        }

        User user = optionalUser.get();

        if (user.getStatus() != UserStatus.PENDING_VERIFICATION
                || user.isEmailVerified()) {
            return Optional.empty();
        }

        revokeUnusedTokens(user.getId());

        String rawToken = tokenGenerator.generate();
        String tokenHash = tokenHasher.hash(rawToken);

        Instant expiresAt = Instant.now()
                .plus(properties.ttl());

        UserActionToken token = UserActionToken.create(
                user,
                tokenHash,
                TokenType.EMAIL_VERIFICATION,
                expiresAt
        );

        tokenRepository.save(token);

        return Optional.of(
                new EmailVerificationToken(
                        user.getPublicId(),
                        user.getEmail(),
                        user.getFullName(),
                        rawToken,
                        expiresAt
                )
        );
    }

    @Transactional
    public EmailVerificationResult verifyToken(String rawToken) {

        if (rawToken == null
                || !TOKEN_PATTERN.matcher(rawToken).matches()) {
            return EmailVerificationResult.INVALID_TOKEN;
        }

        String tokenHash = tokenHasher.hash(rawToken);

        Optional<Long> optionalUserId =
                tokenRepository.findUserIdByTokenHashAndTokenType(
                        tokenHash,
                        TokenType.EMAIL_VERIFICATION
                );

        if (optionalUserId.isEmpty()) {
            return EmailVerificationResult.INVALID_TOKEN;
        }

        Optional<User> optionalUser =
                userRepository.findByIdForUpdate(
                        optionalUserId.get()
                );

        if (optionalUser.isEmpty()) {
            return EmailVerificationResult.INVALID_TOKEN;
        }

        User user = optionalUser.get();

        Optional<UserActionToken> optionalToken =
                tokenRepository.findForUpdate(
                        tokenHash,
                        TokenType.EMAIL_VERIFICATION
                );

        if (optionalToken.isEmpty()) {
            return EmailVerificationResult.INVALID_TOKEN;
        }

        UserActionToken token = optionalToken.get();

        if (!user.getId().equals(token.getUser().getId())) {
            return EmailVerificationResult.INVALID_TOKEN;
        }

        if (token.isUsed()) {
            return EmailVerificationResult.TOKEN_ALREADY_USED;
        }

        if (token.isRevoked()) {
            return EmailVerificationResult.TOKEN_REVOKED;
        }

        if (token.isExpired()) {
            return EmailVerificationResult.TOKEN_EXPIRED;
        }

        if (user.getStatus() != UserStatus.PENDING_VERIFICATION
                || user.isEmailVerified()) {
            return EmailVerificationResult.ACCOUNT_NOT_ELIGIBLE;
        }

        token.markAsUsed();

        user.verifyEmail();

        revokeUnusedTokens(user.getId());

        return EmailVerificationResult.SUCCESS;
    }

    private void revokeUnusedTokens(Long userId) {

        tokenRepository.findUnusedTokensForUpdate(
                userId,
                TokenType.EMAIL_VERIFICATION
        ).forEach(UserActionToken::revoke);
    }
}