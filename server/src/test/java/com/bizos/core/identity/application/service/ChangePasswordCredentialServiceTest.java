package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.model.UserSession;

import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ChangePasswordCredentialServiceTest {

    private static final Long USER_ID = 1L;

    private static final String USER_PUBLIC_ID =
            "550e8400-e29b-41d4-a716-446655440000";

    private static final String SESSION_PUBLIC_ID =
            "660e8400-e29b-41d4-a716-446655440000";

    private static final String PASSWORD_HASH =
            "stored-password-hash";

    private static final Instant PASSWORD_CHANGED_AT =
            Instant.parse("2026-12-01T08:00:00Z");

    private UserRepository userRepository;

    private UserCredentialRepository credentialRepository;

    private UserSessionRepository sessionRepository;

    private ChangePasswordCredentialService service;

    private User user;

    private UserSession session;

    private UserCredential credential;

    @BeforeEach
    void setUp() {

        userRepository = mock(UserRepository.class);

        credentialRepository = mock(
                UserCredentialRepository.class
        );

        sessionRepository = mock(
                UserSessionRepository.class
        );

        user = mock(User.class);

        session = mock(UserSession.class);

        credential = mock(UserCredential.class);

        when(user.getId()).thenReturn(USER_ID);

        when(user.getPublicId())
                .thenReturn(USER_PUBLIC_ID);

        when(user.canLogin()).thenReturn(true);

        when(session.getPublicId())
                .thenReturn(SESSION_PUBLIC_ID);

        when(session.isActive()).thenReturn(true);

        when(credential.getPasswordHash())
                .thenReturn(PASSWORD_HASH);

        when(credential.getPasswordChangedAt())
                .thenReturn(PASSWORD_CHANGED_AT);

        when(userRepository.findByPublicId(USER_PUBLIC_ID))
                .thenReturn(Optional.of(user));

        when(sessionRepository.findByPublicIdAndUserId(
                SESSION_PUBLIC_ID,

                USER_ID
        )).thenReturn(Optional.of(session));

        when(credentialRepository.findById(USER_ID))
                .thenReturn(Optional.of(credential));

        service = new ChangePasswordCredentialService(
                userRepository,

                credentialRepository,

                sessionRepository
        );
    }

    @Test
    void shouldLoadCredentialSnapshot() {

        var snapshot = service.loadCredential(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID
        );

        assertEquals(USER_ID, snapshot.userId());

        assertEquals(
                USER_PUBLIC_ID,

                snapshot.userPublicId()
        );

        assertEquals(
                SESSION_PUBLIC_ID,

                snapshot.sessionPublicId()
        );

        assertEquals(
                PASSWORD_HASH,

                snapshot.passwordHash()
        );

        assertEquals(
                PASSWORD_CHANGED_AT,

                snapshot.passwordChangedAt()
        );
    }

    @Test
    void shouldRejectMissingUser() {

        when(userRepository.findByPublicId(USER_PUBLIC_ID))
                .thenReturn(Optional.empty());

        assertThrows(
                SessionException.class,

                () -> service.loadCredential(
                        USER_PUBLIC_ID,

                        SESSION_PUBLIC_ID
                )
        );

        verifyNoInteractions(
                sessionRepository,

                credentialRepository
        );
    }

    @Test
    void shouldRejectInactiveUser() {

        when(user.canLogin()).thenReturn(false);

        assertThrows(
                SessionException.class,

                () -> service.loadCredential(
                        USER_PUBLIC_ID,

                        SESSION_PUBLIC_ID
                )
        );

        verifyNoInteractions(
                sessionRepository,

                credentialRepository
        );
    }

    @Test
    void shouldRejectMissingSession() {

        when(sessionRepository.findByPublicIdAndUserId(
                SESSION_PUBLIC_ID,

                USER_ID
        )).thenReturn(Optional.empty());

        assertThrows(
                SessionException.class,

                () -> service.loadCredential(
                        USER_PUBLIC_ID,

                        SESSION_PUBLIC_ID
                )
        );

        verifyNoInteractions(credentialRepository);
    }

    @Test
    void shouldRejectInactiveSession() {

        when(session.isActive()).thenReturn(false);

        assertThrows(
                SessionException.class,

                () -> service.loadCredential(
                        USER_PUBLIC_ID,

                        SESSION_PUBLIC_ID
                )
        );

        verifyNoInteractions(credentialRepository);
    }

    @Test
    void shouldRejectMissingCredential() {

        when(credentialRepository.findById(USER_ID))
                .thenReturn(Optional.empty());

        assertThrows(
                SessionException.class,

                () -> service.loadCredential(
                        USER_PUBLIC_ID,

                        SESSION_PUBLIC_ID
                )
        );
    }

    @Test
    void shouldRejectBlankIdentifiers() {

        assertThrows(
                SessionException.class,

                () -> service.loadCredential(
                        "",

                        SESSION_PUBLIC_ID
                )
        );

        assertThrows(
                SessionException.class,

                () -> service.loadCredential(
                        USER_PUBLIC_ID,

                        ""
                )
        );

        verifyNoInteractions(
                userRepository,

                sessionRepository,

                credentialRepository
        );
    }

    @Test
    void shouldRedactCredentialSnapshot() {

        var snapshot = service.loadCredential(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID
        );

        assertFalse(
                snapshot.toString().contains(PASSWORD_HASH)
        );

        assertEquals(
                "PasswordChangeCredentialSnapshot[REDACTED]",

                snapshot.toString()
        );
    }
}