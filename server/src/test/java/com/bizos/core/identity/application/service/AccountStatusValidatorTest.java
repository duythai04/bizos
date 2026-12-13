package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.LoginException;
import com.bizos.core.identity.domain.model.User;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AccountStatusValidatorTest {

    private AccountStatusValidator validator;

    @BeforeEach
    void setUp() {
        validator = new AccountStatusValidator();
    }

    @Test
    void shouldAllowActiveVerifiedAccount() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.ACTIVE);

        when(user.isEmailVerified())
                .thenReturn(true);

        when(user.canLogin())
                .thenReturn(true);

        assertDoesNotThrow(
                () -> validator.validate(user)
        );
    }

    @Test
    void shouldRejectPendingVerificationAccount() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.PENDING_VERIFICATION);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.EMAIL_NOT_VERIFIED,
                exception.getErrorCode()
        );

        assertEquals(
                "Please verify your email before logging in",
                exception.getMessage()
        );
    }

    @Test
    void shouldRejectSuspendedAccount() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.SUSPENDED);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.ACCOUNT_SUSPENDED,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectDisabledAccount() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.DISABLED);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.ACCOUNT_DISABLED,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectActiveAccountWithoutVerifiedEmail() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.ACTIVE);

        when(user.isEmailVerified())
                .thenReturn(false);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.EMAIL_NOT_VERIFIED,
                exception.getErrorCode()
        );

        verify(user, never()).canLogin();
    }

    @Test
    void shouldRejectAccountWhenDomainRuleDisallowsLogin() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.ACTIVE);

        when(user.isEmailVerified())
                .thenReturn(true);

        when(user.canLogin())
                .thenReturn(false);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.INVALID_CREDENTIALS,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectNullUser() {
        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(null)
        );

        assertEquals(
                IdentityErrorCode.INVALID_CREDENTIALS,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectNullAccountStatus() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(null);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.INVALID_CREDENTIALS,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectSuspendedAccountBeforeEmailValidation() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.SUSPENDED);

        assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        verify(user, never()).isEmailVerified();
        verify(user, never()).canLogin();
    }

    @Test
    void shouldRejectDisabledAccountBeforeEmailValidation() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.DISABLED);

        assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        verify(user, never()).isEmailVerified();
        verify(user, never()).canLogin();
    }

    @Test
    void shouldNotUpdateLastLoginDuringValidation() {
        User user = mock(User.class);

        when(user.getStatus())
                .thenReturn(UserStatus.ACTIVE);

        when(user.isEmailVerified())
                .thenReturn(true);

        when(user.canLogin())
                .thenReturn(true);

        validator.validate(user);

        verify(user, never()).recordLogin();
    }

    @Test
    void shouldRejectRealPendingUser() {
        User user = User.register(
                "owner@example.com",
                "Nguyen Van A"
        );

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.EMAIL_NOT_VERIFIED,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldAllowRealVerifiedUser() {
        User user = User.register(
                "owner@example.com",
                "Nguyen Van A"
        );

        user.verifyEmail();

        assertEquals(
                UserStatus.ACTIVE,
                user.getStatus()
        );

        assertDoesNotThrow(
                () -> validator.validate(user)
        );
    }

    @Test
    void shouldRejectRealSuspendedUser() {
        User user = User.register(
                "owner@example.com",
                "Nguyen Van A"
        );

        user.verifyEmail();
        user.suspend();

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.ACCOUNT_SUSPENDED,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldAllowRealReactivatedUser() {
        User user = User.register(
                "owner@example.com",
                "Nguyen Van A"
        );

        user.verifyEmail();
        user.suspend();
        user.reactivate();

        assertDoesNotThrow(
                () -> validator.validate(user)
        );
    }

    @Test
    void shouldRejectRealDisabledUser() {
        User user = User.register(
                "owner@example.com",
                "Nguyen Van A"
        );

        user.verifyEmail();
        user.disable();

        LoginException exception = assertThrows(
                LoginException.class,
                () -> validator.validate(user)
        );

        assertEquals(
                IdentityErrorCode.ACCOUNT_DISABLED,
                exception.getErrorCode()
        );
    }
}