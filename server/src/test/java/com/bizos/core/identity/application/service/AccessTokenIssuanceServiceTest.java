package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.infrastructure.token.AccessToken;
import com.bizos.core.identity.infrastructure.token.JwtTokenService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AccessTokenIssuanceServiceTest {

    private JwtTokenService jwtTokenService;
    private AccessTokenIssuanceService service;

    private User user;
    private UserSession session;
    private AccessToken accessToken;

    @BeforeEach
    void setUp() {
        jwtTokenService = mock(JwtTokenService.class);

        service = new AccessTokenIssuanceService(
                jwtTokenService
        );

        user = mock(User.class);
        session = mock(UserSession.class);

        accessToken = new AccessToken(
                "sample-access-token",
                "Bearer",
                900L,
                Instant.now().plusSeconds(900)
        );

        when(user.getId()).thenReturn(1L);
        when(user.canLogin()).thenReturn(true);

        when(session.getId()).thenReturn(100L);
        when(session.getUser()).thenReturn(user);
        when(session.isActive()).thenReturn(true);

        when(jwtTokenService.generate(user, session))
                .thenReturn(accessToken);
    }

    @Test
    void shouldIssueAccessToken() {
        AccessToken result = service.issue(session);

        assertSame(accessToken, result);

        verify(jwtTokenService).generate(
                user,
                session
        );
    }

    @Test
    void shouldReturnBearerToken() {
        AccessToken result = service.issue(session);

        assertEquals("Bearer", result.tokenType());
    }

    @Test
    void shouldReturnTokenExpiration() {
        AccessToken result = service.issue(session);

        assertEquals(900L, result.expiresIn());

        assertEquals(
                accessToken.expiresAt(),
                result.expiresAt()
        );
    }

    @Test
    void shouldRejectNullSession() {
        assertThrows(
                NullPointerException.class,
                () -> service.issue(null)
        );

        verifyNoInteractions(jwtTokenService);
    }

    @Test
    void shouldRejectUnpersistedSession() {
        when(session.getId()).thenReturn(null);

        assertThrows(
                IllegalStateException.class,
                () -> service.issue(session)
        );

        verifyNoInteractions(jwtTokenService);
    }

    @Test
    void shouldRejectInactiveSession() {
        when(session.isActive()).thenReturn(false);

        assertThrows(
                IllegalStateException.class,
                () -> service.issue(session)
        );

        verifyNoInteractions(jwtTokenService);
    }

    @Test
    void shouldRejectSessionWithoutOwner() {
        when(session.getUser()).thenReturn(null);

        assertThrows(
                IllegalStateException.class,
                () -> service.issue(session)
        );

        verifyNoInteractions(jwtTokenService);
    }

    @Test
    void shouldRejectUnpersistedUser() {
        when(user.getId()).thenReturn(null);

        assertThrows(
                IllegalStateException.class,
                () -> service.issue(session)
        );

        verifyNoInteractions(jwtTokenService);
    }

    @Test
    void shouldRejectIneligibleUser() {
        when(user.canLogin()).thenReturn(false);

        assertThrows(
                IllegalStateException.class,
                () -> service.issue(session)
        );

        verifyNoInteractions(jwtTokenService);
    }

    @Test
    void shouldPropagateTokenGenerationFailure() {
        when(jwtTokenService.generate(user, session))
                .thenThrow(
                        new IllegalStateException(
                                "Token generation failed"
                        )
                );

        assertThrows(
                IllegalStateException.class,
                () -> service.issue(session)
        );
    }

    @Test
    void shouldNotExposeTokenInToString() {
        assertFalse(
                accessToken.toString()
                        .contains("sample-access-token")
        );
    }

    @Test
    void shouldUseSessionOwnerForTokenGeneration() {
        User sessionOwner = mock(User.class);

        when(sessionOwner.getId()).thenReturn(2L);
        when(sessionOwner.canLogin()).thenReturn(true);

        when(session.getUser())
                .thenReturn(sessionOwner);

        when(jwtTokenService.generate(
                sessionOwner,
                session
        )).thenReturn(accessToken);

        service.issue(session);

        verify(jwtTokenService).generate(
                sessionOwner,
                session
        );

        verify(jwtTokenService, never()).generate(
                user,
                session
        );
    }
}