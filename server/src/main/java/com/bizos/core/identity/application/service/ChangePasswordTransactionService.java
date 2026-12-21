package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.response.ChangePasswordResponse;

import com.bizos.core.identity.application.model.PasswordChangeCredentialSnapshot;

import com.bizos.core.identity.domain.enums.TokenType;

import com.bizos.core.identity.domain.exception.ChangePasswordException;
import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.core.identity.domain.model.UserActionToken;

import com.bizos.core.identity.domain.repository.UserActionTokenRepository;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
public class ChangePasswordTransactionService {

    private final UserRepository userRepository;

    private final UserCredentialRepository credentialRepository;

    private final UserSessionRepository sessionRepository;

    private final UserActionTokenRepository tokenRepository;

    private final SessionRevocationService sessionRevocationService;

    public ChangePasswordTransactionService(
            UserRepository userRepository,

            UserCredentialRepository credentialRepository,

            UserSessionRepository sessionRepository,

            UserActionTokenRepository tokenRepository,

            SessionRevocationService sessionRevocationService
    ) {
        this.userRepository = userRepository;

        this.credentialRepository = credentialRepository;

        this.sessionRepository = sessionRepository;

        this.tokenRepository = tokenRepository;

        this.sessionRevocationService =
                sessionRevocationService;
    }

    @Transactional
    public ChangePasswordResponse changePassword(
            PasswordChangeCredentialSnapshot snapshot,

            String newPasswordHash
    ) {

        Objects.requireNonNull(snapshot);

        if (newPasswordHash == null
                || newPasswordHash.isBlank()
                || newPasswordHash.equals(
                        snapshot.passwordHash()
                )) {

            throw new IllegalArgumentException(
                    "New password hash is invalid"
            );
        }

        var user = userRepository
                .findByIdForUpdate(snapshot.userId())
                .orElseThrow(
                        SessionException::invalidSession
                );

        if (!Objects.equals(
                user.getId(),

                snapshot.userId()
        ) || !Objects.equals(
                user.getPublicId(),

                snapshot.userPublicId()
        ) || !user.canLogin()) {

            throw SessionException.invalidSession();
        }

        var credential = credentialRepository
                .findByUserIdForUpdate(user.getId())
                .orElseThrow(
                        SessionException::invalidSession
                );

        var session = sessionRepository
                .findOwnedSessionForUpdate(
                        snapshot.sessionPublicId(),

                        user.getId()
                )
                .orElseThrow(
                        SessionException::invalidSession
                );

        if (!session.isActive()) {

            throw SessionException.invalidSession();
        }

        boolean samePasswordHash = Objects.equals(
                credential.getPasswordHash(),

                snapshot.passwordHash()
        );

        boolean samePasswordChangedAt = Objects.equals(
                credential.getPasswordChangedAt(),

                snapshot.passwordChangedAt()
        );

        if (!samePasswordHash || !samePasswordChangedAt) {

            throw ChangePasswordException
                    .invalidCurrentPassword();
        }

        credential.changePassword(newPasswordHash);

        tokenRepository.findUnusedTokensForUpdate(
                user.getId(),

                TokenType.PASSWORD_RESET
        ).forEach(UserActionToken::revoke);

        int revokedSessions =
                sessionRevocationService.revokeAllSessions(
                        user.getPublicId()
                );

        return ChangePasswordResponse.success(
                revokedSessions
        );
    }
}