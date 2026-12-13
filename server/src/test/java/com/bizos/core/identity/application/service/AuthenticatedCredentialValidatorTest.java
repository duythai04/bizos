package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.LoginException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthenticatedCredentialValidatorTest {

    private static final Instant PASSWORD_CHANGED_AT =
            Instant.parse("2026-12-13T10:00:00Z");

    private UserRepository userRepository;
    private UserCredentialRepository credentialRepository;
    private AccountStatusValidator accountStatusValidator;

    private AuthenticatedCredentialValidator validator;

    private AuthenticatedCredential snapshot;
    private User user;
    private UserCredential credential;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);

        credentialRepository =
                mock(UserCredentialRepository.class);

        accountStatusValidator =
                mock(AccountStatusValidator.class);

        validator = new AuthenticatedCredentialValidator(
                userRepository,
                credentialRepository,
                accountStatusValidator
        );

        snapshot = new AuthenticatedCredential(
                1L,
                "user-public-id",
                "password-hash",
                PASSWORD_CHANGED_AT
        );

        user = mock(User.class);
        credential = mock(UserCredential.class);

        when(user.getId()).thenReturn(1L);

        when(user.getPublicId())
                .thenReturn("user-public-id");

        when(credential.getPasswordHash())
                .thenReturn("password-hash");

        when(credential.getPasswordChangedAt())
                .thenReturn(PASSWORD_CHANGED_AT);

        when(userRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(user));

        when(credentialRepository.findByUserIdForUpdate(1L))
                .thenReturn(Optional.of(credential));
    }

    @Test
    void shouldAcceptUnchangedCredential() {
        User result = validator.validateAndLock(snapshot);

        assertSame(user, result);

        verify(accountStatusValidator).validate(user);
    }

    @Test
    void shouldLockUserBeforeCredential() {
        validator.validateAndLock(snapshot);

        InOrder order = inOrder(
                userRepository,
                credentialRepository,
                accountStatusValidator
        );

        order.verify(userRepository)
                .findByIdForUpdate(1L);

        order.verify(credentialRepository)
                .findByUserIdForUpdate(1L);

        order.verify(accountStatusValidator)
                .validate(user);
    }

    @Test
    void shouldRejectMissingUser() {
        when(userRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.empty());

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validateAndLock(snapshot)
        );

        assertEquals(
                IdentityErrorCode.INVALID_CREDENTIALS,
                exception.getErrorCode()
        );

        verifyNoInteractions(credentialRepository);
    }

    @Test
    void shouldRejectChangedPublicId() {
        when(user.getPublicId())
                .thenReturn("different-public-id");

        assertThrows(
                LoginException.class,
                () -> validator.validateAndLock(snapshot)
        );

        verifyNoInteractions(credentialRepository);
    }

    @Test
    void shouldRejectMissingCredential() {
        when(credentialRepository.findByUserIdForUpdate(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                LoginException.class,
                () -> validator.validateAndLock(snapshot)
        );

        verifyNoInteractions(accountStatusValidator);
    }

    @Test
    void shouldRejectChangedPasswordHash() {
        when(credential.getPasswordHash())
                .thenReturn("new-password-hash");

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validateAndLock(snapshot)
        );

        assertEquals(
                IdentityErrorCode.INVALID_CREDENTIALS,
                exception.getErrorCode()
        );

        verifyNoInteractions(accountStatusValidator);
    }

    @Test
    void shouldRejectChangedPasswordTimestamp() {
        when(credential.getPasswordChangedAt())
                .thenReturn(
                        PASSWORD_CHANGED_AT.plusSeconds(60)
                );

        assertThrows(
                LoginException.class,
                () -> validator.validateAndLock(snapshot)
        );

        verifyNoInteractions(accountStatusValidator);
    }

    @Test
    void shouldRejectSuspendedAccount() {
        doThrow(LoginException.accountSuspended())
                .when(accountStatusValidator)
                .validate(user);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validateAndLock(snapshot)
        );

        assertEquals(
                IdentityErrorCode.ACCOUNT_SUSPENDED,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectDisabledAccount() {
        doThrow(LoginException.accountDisabled())
                .when(accountStatusValidator)
                .validate(user);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validateAndLock(snapshot)
        );

        assertEquals(
                IdentityErrorCode.ACCOUNT_DISABLED,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectNullSnapshot() {
        assertThrows(
                LoginException.class,
                () -> validator.validateAndLock(null)
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(credentialRepository);
    }
}