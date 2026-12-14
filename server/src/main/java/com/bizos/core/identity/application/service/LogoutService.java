package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.response.LogoutResponse;
import com.bizos.core.identity.api.dto.response.LogoutAllResponse;

import org.springframework.stereotype.Service;

@Service
public class LogoutService {

    private final SessionRevocationService sessionRevocationService;

    public LogoutService(
            SessionRevocationService sessionRevocationService
    ) {
        this.sessionRevocationService = sessionRevocationService;
    }

    public LogoutResponse logout(
            String userPublicId,
            String sessionPublicId
    ) {
        sessionRevocationService.revokeSession(
                userPublicId,
                sessionPublicId,
                sessionPublicId
        );

        return LogoutResponse.success();
    }

    public LogoutAllResponse logoutAll(String userPublicId) {

        int revokedSessions = sessionRevocationService
                .revokeAllSessions(userPublicId);

        return new LogoutAllResponse(revokedSessions);
    }
}