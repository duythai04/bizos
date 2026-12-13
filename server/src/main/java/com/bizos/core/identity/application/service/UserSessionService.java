package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.application.model.SessionClientContext;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.domain.repository.UserSessionRepository;
import com.bizos.core.identity.infrastructure.config.SessionProperties;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Objects;

@Service
public class UserSessionService {

    private final AuthenticatedCredentialValidator credentialValidator;
    private final UserSessionRepository sessionRepository;
    private final SessionProperties sessionProperties;

    public UserSessionService(
            AuthenticatedCredentialValidator credentialValidator,
            UserSessionRepository sessionRepository,
            SessionProperties sessionProperties
    ) {
        this.credentialValidator = credentialValidator;
        this.sessionRepository = sessionRepository;
        this.sessionProperties = sessionProperties;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public UserSession createSession(
            AuthenticatedCredential authenticatedCredential,
            SessionClientContext clientContext
    ) {
        Objects.requireNonNull(clientContext);

        User user = credentialValidator.validateAndLock(
                authenticatedCredential
        );

        Instant expiresAt = Instant.now().plus(
                sessionProperties.ttl()
        );

        UserSession session = UserSession.create(
                user,
                clientContext.ipAddress(),
                clientContext.userAgent(),
                expiresAt
        );

        return sessionRepository.save(session);
    }
}