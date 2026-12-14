package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.SessionRevocationResult;
import com.bizos.core.identity.domain.enums.SessionStatus;
import com.bizos.core.identity.domain.exception.SessionException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
public class SessionRevocationService {

    private final UserRepository userRepository;
    private final UserSessionRepository sessionRepository;
    private final RefreshTokenRevocationService tokenRevocationService;

    public SessionRevocationService(
            UserRepository userRepository,
            UserSessionRepository sessionRepository,
            RefreshTokenRevocationService tokenRevocationService
    ) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.tokenRevocationService = tokenRevocationService;
    }

    @Transactional
    public SessionRevocationResult revokeSession(
            String userPublicId,
            String targetSessionPublicId,
            String currentSessionPublicId
    ) {
        User user = lockUser(userPublicId);

        UserSession session = sessionRepository
                .findOwnedSessionForUpdate(
                        targetSessionPublicId,
                        user.getId()
                )
                .orElseThrow(SessionException::sessionNotFound);

        revokeLockedSession(session);

        return new SessionRevocationResult(
                session.getPublicId(),
                session.getStatus() == SessionStatus.REVOKED,
                Objects.equals(
                        session.getPublicId(),
                        currentSessionPublicId
                )
        );
    }

    @Transactional
    public int revokeAllSessions(String userPublicId) {

        User user = lockUser(userPublicId);

        var sessions = sessionRepository
                .findAllByUserIdAndStatusForUpdate(
                        user.getId(),
                        SessionStatus.ACTIVE
                );

        int revokedSessions = 0;

        for (UserSession session : sessions) {
            revokeLockedSession(session);

            if (session.getStatus() == SessionStatus.REVOKED) {
                revokedSessions++;
            }
        }

        return revokedSessions;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void revokeLockedSession(UserSession session) {

        Objects.requireNonNull(session);

        if (session.getId() == null) {
            throw new IllegalArgumentException(
                    "Session must be persisted"
            );
        }

        session.revoke();

        tokenRevocationService.revokeAllForLockedSession(
                session.getId()
        );
    }

    private User lockUser(String userPublicId) {
        return userRepository
                .findByPublicIdForUpdate(userPublicId)
                .orElseThrow(SessionException::userNotFound);
    }
}