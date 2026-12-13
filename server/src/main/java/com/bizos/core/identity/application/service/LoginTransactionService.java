package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.response.LoginResponse;
import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.application.model.IssuedRefreshToken;
import com.bizos.core.identity.application.model.LoginResult;
import com.bizos.core.identity.application.model.SessionClientContext;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.infrastructure.token.AccessToken;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoginTransactionService {

    private final UserSessionService userSessionService;
    private final AccessTokenIssuanceService accessTokenIssuanceService;
    private final RefreshTokenIssuanceService refreshTokenIssuanceService;

    public LoginTransactionService(
            UserSessionService userSessionService,
            AccessTokenIssuanceService accessTokenIssuanceService,
            RefreshTokenIssuanceService refreshTokenIssuanceService
    ) {
        this.userSessionService = userSessionService;
        this.accessTokenIssuanceService = accessTokenIssuanceService;
        this.refreshTokenIssuanceService = refreshTokenIssuanceService;
    }

    @Transactional
    public LoginResult completeLogin(
            AuthenticatedCredential credential,
            SessionClientContext clientContext
    ) {
        UserSession session = userSessionService.createSession(
                credential,
                clientContext
        );

        User user = session.getUser();

        AccessToken accessToken =
                accessTokenIssuanceService.issue(session);

        IssuedRefreshToken refreshToken =
                refreshTokenIssuanceService.issueInitialToken(session);

        user.recordLogin();

        LoginResponse response = LoginResponse.from(
                accessToken,
                user,
                session
        );

        return new LoginResult(
                response,
                refreshToken
        );
    }
}