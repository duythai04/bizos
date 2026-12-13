package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.application.model.IssuedRefreshToken;
import com.bizos.core.identity.application.model.LoginResult;
import com.bizos.core.identity.application.model.SessionClientContext;
import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.exception.LoginException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.infrastructure.token.AccessToken;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class LoginTransactionServiceTest {

    private UserSessionService sessionService;
    private AccessTokenIssuanceService accessTokenService;
    private RefreshTokenIssuanceService refreshTokenService;

    private LoginTransactionService service;

    private AuthenticatedCredential credential;
    private SessionClientContext context;

    private User user;
    private UserSession session;

    private AccessToken accessToken;
    private IssuedRefreshToken refreshToken;

    @BeforeEach
    void setUp() {
        sessionService = mock(UserSessionService.class);

        accessTokenService =
                mock(AccessTokenIssuanceService.class);

        refreshTokenService =
                mock(RefreshTokenIssuanceService.class);

        service = new LoginTransactionService(
                sessionService,
                accessTokenService,
                refreshTokenService
        );

        credential = new AuthenticatedCredential(
                1L,
                "user-public-id",
                "password-hash",
                Instant.now()
        );

        context = new SessionClientContext(
                "127.0.0.1",
                "Mozilla/5.0"
        );

        user = mock(User.class);
        session = mock(UserSession.class);

        when(user.getPublicId())
                .thenReturn("user-public-id");

        when(user.getFullName())
                .thenReturn("Nguyen Van A");

        when(user.getEmail())
                .thenReturn("owner@example.com");

        when(user.getStatus())
                .thenReturn(UserStatus.ACTIVE);

        when(user.isEmailVerified())
                .thenReturn(true);

        when(session.getUser())
                .thenReturn(user);

        when(session.getPublicId())
                .thenReturn("session-public-id");

        when(session.getExpiresAt())
                .thenReturn(
                        Instant.now().plusSeconds(2592000)
                );

        accessToken = new AccessToken(
                "sample-access-token",
                "Bearer",
                900L,
                Instant.now().plusSeconds(900)
        );

        refreshToken = new IssuedRefreshToken(
                "a".repeat(43),
                session.getExpiresAt()
        );

        when(sessionService.createSession(
                credential,
                context
        )).thenReturn(session);

        when(accessTokenService.issue(session))
                .thenReturn(accessToken);

        when(refreshTokenService.issueInitialToken(session))
                .thenReturn(refreshToken);
    }

    @Test
    void shouldCompleteLoginSuccessfully() {
        LoginResult result = service.completeLogin(
                credential,
                context
        );

        assertNotNull(result);

        assertEquals(
                "sample-access-token",
                result.response().accessToken()
        );

        assertEquals(
                "Bearer",
                result.response().tokenType()
        );

        assertSame(
                refreshToken,
                result.refreshToken()
        );
    }

    @Test
    void shouldExecuteOperationsInCorrectOrder() {
        service.completeLogin(credential, context);

        InOrder order = inOrder(
                sessionService,
                accessTokenService,
                refreshTokenService,
                user
        );

        order.verify(sessionService)
                .createSession(credential, context);

        order.verify(accessTokenService)
                .issue(session);

        order.verify(refreshTokenService)
                .issueInitialToken(session);

        order.verify(user)
                .recordLogin();
    }

    @Test
    void shouldReturnCorrectUserInformation() {
        LoginResult result = service.completeLogin(
                credential,
                context
        );

        assertEquals(
                "user-public-id",
                result.response().user().publicId()
        );

        assertEquals(
                "owner@example.com",
                result.response().user().email()
        );

        assertTrue(
                result.response().user().emailVerified()
        );
    }

    @Test
    void shouldReturnCorrectSessionInformation() {
        LoginResult result = service.completeLogin(
                credential,
                context
        );

        assertEquals(
                "session-public-id",
                result.response().session().publicId()
        );

        assertEquals(
                session.getExpiresAt(),
                result.response().session().expiresAt()
        );
    }

    @Test
    void shouldUpdateLastLogin() {
        service.completeLogin(credential, context);

        verify(user).recordLogin();
    }

    @Test
    void shouldStopWhenSessionCreationFails() {
        when(sessionService.createSession(
                credential,
                context
        )).thenThrow(LoginException.invalidCredentials());

        assertThrows(
                LoginException.class,
                () -> service.completeLogin(
                        credential,
                        context
                )
        );

        verifyNoInteractions(accessTokenService);
        verifyNoInteractions(refreshTokenService);

        verify(user, never()).recordLogin();
    }

    @Test
    void shouldStopWhenAccessTokenIssuanceFails() {
        when(accessTokenService.issue(session))
                .thenThrow(
                        new IllegalStateException(
                                "Access token generation failed"
                        )
                );

        assertThrows(
                IllegalStateException.class,
                () -> service.completeLogin(
                        credential,
                        context
                )
        );

        verifyNoInteractions(refreshTokenService);
        verify(user, never()).recordLogin();
    }

    @Test
    void shouldStopWhenRefreshTokenIssuanceFails() {
        when(refreshTokenService.issueInitialToken(session))
                .thenThrow(
                        new IllegalStateException(
                                "Refresh token generation failed"
                        )
                );

        assertThrows(
                IllegalStateException.class,
                () -> service.completeLogin(
                        credential,
                        context
                )
        );

        verify(user, never()).recordLogin();
    }

    @Test
    void shouldPropagateLastLoginUpdateFailure() {
        doThrow(
                new IllegalStateException(
                        "Last login update failed"
                )
        ).when(user).recordLogin();

        assertThrows(
                IllegalStateException.class,
                () -> service.completeLogin(
                        credential,
                        context
                )
        );
    }

    @Test
    void shouldNotExposeTokensInToString() {
        LoginResult result = service.completeLogin(
                credential,
                context
        );

        assertFalse(
                result.toString()
                        .contains(accessToken.value())
        );

        assertFalse(
                result.toString()
                        .contains(refreshToken.rawToken())
        );
    }
}