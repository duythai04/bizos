package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.infrastructure.token.AccessToken;
import com.bizos.core.identity.infrastructure.token.JwtTokenService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
public class AccessTokenIssuanceService {

    private final JwtTokenService jwtTokenService;

    public AccessTokenIssuanceService(
            JwtTokenService jwtTokenService
    ) {
        this.jwtTokenService = jwtTokenService;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public AccessToken issue(UserSession session) {
        Objects.requireNonNull(
                session,
                "Session must not be null"
        );

        if (session.getId() == null) {
            throw new IllegalStateException(
                    "Session must be persisted before issuing access token"
            );
        }

        if (!session.isActive()) {
            throw new IllegalStateException(
                    "Session is not active"
            );
        }

        User user = session.getUser();

        if (user == null || user.getId() == null) {
            throw new IllegalStateException(
                    "Session owner must be persisted"
            );
        }

        if (!user.canLogin()) {
            throw new IllegalStateException(
                    "Session owner is not eligible to authenticate"
            );
        }

        return jwtTokenService.generate(
                user,
                session
        );
    }
}