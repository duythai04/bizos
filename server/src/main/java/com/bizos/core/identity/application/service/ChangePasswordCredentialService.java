package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.PasswordChangeCredentialSnapshot;

import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChangePasswordCredentialService {

    private final UserRepository userRepository;

    private final UserCredentialRepository credentialRepository;

    private final UserSessionRepository sessionRepository;

    public ChangePasswordCredentialService(
            UserRepository userRepository,

            UserCredentialRepository credentialRepository,

            UserSessionRepository sessionRepository
    ) {
        this.userRepository = userRepository;

        this.credentialRepository = credentialRepository;

        this.sessionRepository = sessionRepository;
    }

    @Transactional(readOnly = true)
    public PasswordChangeCredentialSnapshot loadCredential(
            String userPublicId,

            String sessionPublicId
    ) {

        if (userPublicId == null
                || userPublicId.isBlank()
                || sessionPublicId == null
                || sessionPublicId.isBlank()) {

            throw SessionException.invalidSession();
        }

        var user = userRepository
                .findByPublicId(userPublicId)
                .orElseThrow(
                        SessionException::invalidSession
                );

        if (!user.canLogin()) {

            throw SessionException.invalidSession();
        }

        var session = sessionRepository
                .findByPublicIdAndUserId(
                        sessionPublicId,

                        user.getId()
                )
                .orElseThrow(
                        SessionException::invalidSession
                );

        if (!session.isActive()) {

            throw SessionException.invalidSession();
        }

        var credential = credentialRepository
                .findById(user.getId())
                .orElseThrow(
                        SessionException::invalidSession
                );

        return new PasswordChangeCredentialSnapshot(
                user.getId(),

                user.getPublicId(),

                session.getPublicId(),

                credential.getPasswordHash(),

                credential.getPasswordChangedAt()
        );
    }
}