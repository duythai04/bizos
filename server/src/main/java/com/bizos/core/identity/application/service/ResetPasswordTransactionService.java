package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.enums.TokenType;
import com.bizos.core.identity.domain.exception.PasswordResetException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserActionToken;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserActionTokenRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResetPasswordTransactionService {

    private final UserRepository userRepository;
    private final UserCredentialRepository credentialRepository;
    private final UserActionTokenRepository tokenRepository;
    private final SessionRevocationService sessionRevocationService;

    public ResetPasswordTransactionService(
            UserRepository userRepository,
            UserCredentialRepository credentialRepository,
            UserActionTokenRepository tokenRepository,
            SessionRevocationService sessionRevocationService
    ) {
        this.userRepository = userRepository;
        this.credentialRepository = credentialRepository;
        this.tokenRepository = tokenRepository;
        this.sessionRevocationService = sessionRevocationService;
    }

    @Transactional
    public void resetPassword(
            String tokenHash,
            String passwordHash
    ) {

        Long userId = tokenRepository
                .findUserIdByTokenHashAndTokenType(
                        tokenHash,
                        TokenType.PASSWORD_RESET
                )
                .orElseThrow(
                        PasswordResetException::invalidToken
                );

        User user = userRepository
                .findByIdForUpdate(userId)
                .orElseThrow(
                        PasswordResetException::invalidToken
                );

        if (!user.canLogin()) {
            throw PasswordResetException.invalidToken();
        }

        UserCredential credential = credentialRepository
                .findByUserIdForUpdate(userId)
                .orElseThrow(
                        PasswordResetException::invalidToken
                );

        UserActionToken token = tokenRepository
                .findForUpdate(
                        tokenHash,
                        TokenType.PASSWORD_RESET
                )
                .orElseThrow(
                        PasswordResetException::invalidToken
                );

        if (!userId.equals(token.getUser().getId())
                || !token.isValid()) {

            throw PasswordResetException.invalidToken();
        }

        try {
            token.markAsUsed();

        } catch (IllegalStateException exception) {
            throw PasswordResetException.invalidToken();
        }

        credential.changePassword(passwordHash);

        tokenRepository.findUnusedTokensForUpdate(
                userId,
                TokenType.PASSWORD_RESET
        ).forEach(otherToken -> {

            if (!otherToken.getId().equals(token.getId())) {
                otherToken.revoke();
            }
        });

        sessionRevocationService.revokeAllSessions(
                user.getPublicId()
        );
    }
}