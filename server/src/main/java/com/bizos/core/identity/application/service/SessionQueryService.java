package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.response.SessionResponse;
import com.bizos.core.identity.domain.enums.SessionStatus;
import com.bizos.core.identity.domain.exception.SessionException;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class SessionQueryService {

    private final UserRepository userRepository;
    private final UserSessionRepository sessionRepository;

    public SessionQueryService(
            UserRepository userRepository,
            UserSessionRepository sessionRepository
    ) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
    }

    @Transactional(readOnly = true)
    public List<SessionResponse> getActiveSessions(
            String userPublicId,
            String currentSessionPublicId
    ) {
        var user = userRepository.findByPublicId(userPublicId)
                .orElseThrow(SessionException::userNotFound);

        if (!user.canLogin()) {
            throw SessionException.invalidSession();
        }

        return sessionRepository
                .findAllByUserIdAndStatusAndExpiresAtAfterOrderByLastActivityAtDesc(
                        user.getId(),
                        SessionStatus.ACTIVE,
                        Instant.now()
                )
                .stream()
                .map(session -> SessionResponse.from(
                        session,
                        currentSessionPublicId
                ))
                .toList();
    }
}