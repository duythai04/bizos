package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.application.model.SessionClientContext;
import com.bizos.core.identity.domain.enums.SessionStatus;
import com.bizos.core.identity.domain.exception.LoginException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.domain.repository.UserSessionRepository;
import com.bizos.core.identity.infrastructure.config.SessionProperties;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class UserSessionServiceTest {

    private AuthenticatedCredentialValidator credentialValidator;
    private UserSessionRepository sessionRepository;

    private UserSessionService service;

    private AuthenticatedCredential snapshot;
    private SessionClientContext clientContext;
    private User user;

    @BeforeEach
    void setUp() {
        credentialValidator =
                mock(AuthenticatedCredentialValidator.class);

        sessionRepository =
                mock(UserSessionRepository.class);

        SessionProperties properties =
                new SessionProperties(Duration.ofDays(30));

        service = new UserSessionService(
                credentialValidator,
                sessionRepository,
                properties
        );

        snapshot = new AuthenticatedCredential(
                1L,
                "user-public-id",
                "password-hash",
                Instant.parse("2026-12-13T10:00:00Z")
        );

        clientContext = new SessionClientContext(
                "127.0.0.1",
                "Mozilla/5.0"
        );

        user = User.register(
                "owner@example.com",
                "Nguyen Van A"
        );

        user.verifyEmail();

        when(credentialValidator.validateAndLock(snapshot))
                .thenReturn(user);

        when(sessionRepository.save(any(UserSession.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );
    }

    @Test
    void shouldCreateActiveSession() {
        UserSession session = service.createSession(
                snapshot,
                clientContext
        );

        assertEquals(
                SessionStatus.ACTIVE,
                session.getStatus()
        );

        assertSame(user, session.getUser());
        assertTrue(session.isActive());
    }

    @Test
    void shouldGenerateValidPublicId() {
        UserSession session = service.createSession(
                snapshot,
                clientContext
        );

        assertDoesNotThrow(
                () -> UUID.fromString(
                        session.getPublicId()
                )
        );
    }

    @Test
    void shouldStoreClientContext() {
        UserSession session = service.createSession(
                snapshot,
                clientContext
        );

        assertEquals(
                "127.0.0.1",
                session.getIpAddress()
        );

        assertEquals(
                "Mozilla/5.0",
                session.getUserAgent()
        );
    }

    @Test
    void shouldApplyConfiguredExpiration() {
        Instant before = Instant.now();

        UserSession session = service.createSession(
                snapshot,
                clientContext
        );

        Instant after = Instant.now();

        Instant minimum = before.plus(
                Duration.ofDays(30)
        );

        Instant maximum = after.plus(
                Duration.ofDays(30)
        );

        assertFalse(
                session.getExpiresAt().isBefore(minimum)
        );

        assertFalse(
                session.getExpiresAt().isAfter(maximum)
        );
    }

    @Test
    void shouldPersistSession() {
        UserSession session = service.createSession(
                snapshot,
                clientContext
        );

        verify(sessionRepository).save(session);
    }

    @Test
    void shouldCreateIndependentSessions() {
        UserSession first = service.createSession(
                snapshot,
                clientContext
        );

        UserSession second = service.createSession(
                snapshot,
                clientContext
        );

        assertNotEquals(
                first.getPublicId(),
                second.getPublicId()
        );

        verify(sessionRepository, times(2))
                .save(any(UserSession.class));
    }

    @Test
    void shouldNotCreateSessionForInvalidCredential() {
        when(credentialValidator.validateAndLock(snapshot))
                .thenThrow(LoginException.invalidCredentials());

        assertThrows(
                LoginException.class,
                () -> service.createSession(
                        snapshot,
                        clientContext
                )
        );

        verifyNoInteractions(sessionRepository);
    }

    @Test
    void shouldNotCreateSessionForSuspendedAccount() {
        when(credentialValidator.validateAndLock(snapshot))
                .thenThrow(LoginException.accountSuspended());

        assertThrows(
                LoginException.class,
                () -> service.createSession(
                        snapshot,
                        clientContext
                )
        );

        verifyNoInteractions(sessionRepository);
    }

    @Test
    void shouldAcceptMissingClientMetadata() {
        SessionClientContext emptyContext =
                new SessionClientContext(null, null);

        UserSession session = service.createSession(
                snapshot,
                emptyContext
        );

        assertNull(session.getIpAddress());
        assertNull(session.getUserAgent());
    }

    @Test
    void shouldRejectNullClientContext() {
        assertThrows(
                NullPointerException.class,
                () -> service.createSession(snapshot, null)
        );

        verifyNoInteractions(credentialValidator);
        verifyNoInteractions(sessionRepository);
    }
}