package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.PasswordChangeCredentialSnapshot;

import com.bizos.core.identity.domain.enums.TokenType;

import com.bizos.core.identity.domain.exception.ChangePasswordException;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserActionToken;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.model.UserSession;

import com.bizos.core.identity.domain.repository.UserActionTokenRepository;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ChangePasswordTransactionServiceTest {

    private static final Long USER_ID = 1L;

    private static final String USER_PUBLIC_ID =
            "550e8400-e29b-41d4-a716-446655440000";

    private static final String SESSION_PUBLIC_ID =
            "660e8400-e29b-41d4-a716-446655440000";

    private static final String OLD_HASH =
            "old-password-hash";

    private static final String NEW_HASH =
            "new-password-hash";

    private static final Instant PASSWORD_CHANGED_AT =
            Instant.parse("2026-12-01T08:00:00Z");

    private UserRepository userRepository;

    private UserCredentialRepository credentialRepository;

    private UserSessionRepository sessionRepository;

    private UserActionTokenRepository tokenRepository;

    private SessionRevocationService sessionRevocationService;

    private ChangePasswordTransactionService service;

    private PasswordChangeCredentialSnapshot snapshot;

    private User user;

    private UserCredential credential;

    private UserSession session;

    private UserActionToken firstToken;

    private UserActionToken secondToken;

    @BeforeEach
    void setUp() {

        userRepository = mock(UserRepository.class);

        credentialRepository = mock(
                UserCredentialRepository.class
        );

        sessionRepository = mock(
                UserSessionRepository.class
        );

        tokenRepository = mock(
                UserActionTokenRepository.class
        );

        sessionRevocationService = mock(
                SessionRevocationService.class
        );

        user = mock(User.class);

        credential = mock(UserCredential.class);

        session = mock(UserSession.class);

        firstToken = mock(UserActionToken.class);

        secondToken = mock(UserActionToken.class);

        when(user.getId()).thenReturn(USER_ID);

        when(user.getPublicId())
                .thenReturn(USER_PUBLIC_ID);

        when(user.canLogin()).thenReturn(true);

        when(credential.getPasswordHash())
                .thenReturn(OLD_HASH);

        when(credential.getPasswordChangedAt())
                .thenReturn(PASSWORD_CHANGED_AT);

        when(session.isActive()).thenReturn(true);

        when(userRepository.findByIdForUpdate(USER_ID))
                .thenReturn(Optional.of(user));

        when(credentialRepository.findByUserIdForUpdate(
                USER_ID
        )).thenReturn(Optional.of(credential));

        when(sessionRepository.findOwnedSessionForUpdate(
                SESSION_PUBLIC_ID,

                USER_ID
        )).thenReturn(Optional.of(session));

        when(tokenRepository.findUnusedTokensForUpdate(
                USER_ID,

                TokenType.PASSWORD_RESET
        )).thenReturn(
                List.of(firstToken, secondToken)
        );

        when(sessionRevocationService.revokeAllSessions(
                USER_PUBLIC_ID
        )).thenReturn(3);

        snapshot = new PasswordChangeCredentialSnapshot(
                USER_ID,

                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                OLD_HASH,

                PASSWORD_CHANGED_AT
        );

        service = new ChangePasswordTransactionService(
                userRepository,

                credentialRepository,

                sessionRepository,

                tokenRepository,

                sessionRevocationService
        );
    }

    private void assertNoPasswordMutation() {

        verify(credential, never())
                .changePassword(anyString());

        verifyNoInteractions(
                tokenRepository,

                sessionRevocationService
        );
    }

    @Test
    void shouldChangePasswordAndRevokeSessions() {

        var response = service.changePassword(
                snapshot,

                NEW_HASH
        );

        assertTrue(response.passwordChanged());

        assertEquals(
                3,

                response.revokedSessions()
        );

        assertTrue(
                response.reauthenticationRequired()
        );

        var order = inOrder(
                userRepository,

                credentialRepository,

                sessionRepository,

                credential,

                tokenRepository,

                firstToken,

                secondToken,

                sessionRevocationService
        );

        order.verify(userRepository)
                .findByIdForUpdate(USER_ID);

        order.verify(credentialRepository)
                .findByUserIdForUpdate(USER_ID);

        order.verify(sessionRepository)
                .findOwnedSessionForUpdate(
                        SESSION_PUBLIC_ID,

                        USER_ID
                );

        order.verify(credential)
                .changePassword(NEW_HASH);

        order.verify(tokenRepository)
                .findUnusedTokensForUpdate(
                        USER_ID,

                        TokenType.PASSWORD_RESET
                );

        order.verify(firstToken).revoke();

        order.verify(secondToken).revoke();

        order.verify(sessionRevocationService)
                .revokeAllSessions(USER_PUBLIC_ID);
    }

    @Test
    void shouldRejectMissingUser() {

        when(userRepository.findByIdForUpdate(USER_ID))
                .thenReturn(Optional.empty());

        assertThrows(
                SessionException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );

        assertNoPasswordMutation();
    }

    @Test
    void shouldRejectMismatchedUserIdentity() {

        when(user.getPublicId())
                .thenReturn("another-user");

        assertThrows(
                SessionException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );

        assertNoPasswordMutation();
    }

    @Test
    void shouldRejectInactiveUser() {

        when(user.canLogin()).thenReturn(false);

        assertThrows(
                SessionException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );

        assertNoPasswordMutation();
    }

    @Test
    void shouldRejectMissingCredential() {

        when(credentialRepository.findByUserIdForUpdate(
                USER_ID
        )).thenReturn(Optional.empty());

        assertThrows(
                SessionException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );

        assertNoPasswordMutation();
    }

    @Test
    void shouldRejectMissingCurrentSession() {

        when(sessionRepository.findOwnedSessionForUpdate(
                SESSION_PUBLIC_ID,

                USER_ID
        )).thenReturn(Optional.empty());

        assertThrows(
                SessionException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );

        assertNoPasswordMutation();
    }

    @Test
    void shouldRejectInactiveCurrentSession() {

        when(session.isActive()).thenReturn(false);

        assertThrows(
                SessionException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );

        assertNoPasswordMutation();
    }

    @Test
    void shouldRejectChangedCredentialHash() {

        when(credential.getPasswordHash())
                .thenReturn("concurrent-password-hash");

        var exception = assertThrows(
                ChangePasswordException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );

        assertEquals(
                IdentityErrorCode.INVALID_CURRENT_PASSWORD,

                exception.getErrorCode()
        );

        assertNoPasswordMutation();
    }

    @Test
    void shouldRejectChangedCredentialTimestamp() {

        when(credential.getPasswordChangedAt())
                .thenReturn(
                        PASSWORD_CHANGED_AT.plusSeconds(1)
                );

        var exception = assertThrows(
                ChangePasswordException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );

        assertEquals(
                IdentityErrorCode.INVALID_CURRENT_PASSWORD,

                exception.getErrorCode()
        );

        assertNoPasswordMutation();
    }

    @Test
    void shouldSupportUserWithoutPendingResetTokens() {

        when(tokenRepository.findUnusedTokensForUpdate(
                USER_ID,

                TokenType.PASSWORD_RESET
        )).thenReturn(List.of());

        var response = service.changePassword(
                snapshot,

                NEW_HASH
        );

        assertTrue(response.passwordChanged());

        verify(credential)
                .changePassword(NEW_HASH);

        verifyNoInteractions(
                firstToken,

                secondToken
        );
    }

    @Test
    void shouldPropagateSessionRevocationFailure() {

        when(sessionRevocationService.revokeAllSessions(
                USER_PUBLIC_ID
        )).thenThrow(
                new IllegalStateException(
                        "Session revocation failed"
                )
        );

        assertThrows(
                IllegalStateException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );
    }

    @Test
    void shouldRejectSuccessWithoutRevokedSessions() {

        when(sessionRevocationService.revokeAllSessions(
                USER_PUBLIC_ID
        )).thenReturn(0);

        assertThrows(
                IllegalArgumentException.class,

                () -> service.changePassword(
                        snapshot,

                        NEW_HASH
                )
        );
    }

    @Test
    void shouldRejectInvalidNewPasswordHash() {

        assertThrows(
                IllegalArgumentException.class,

                () -> service.changePassword(
                        snapshot,

                        ""
                )
        );

        verifyNoInteractions(
                userRepository,

                credentialRepository,

                sessionRepository,

                tokenRepository,

                sessionRevocationService
        );
    }
}