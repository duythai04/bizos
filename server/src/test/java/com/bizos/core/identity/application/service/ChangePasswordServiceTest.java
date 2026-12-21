package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.ChangePasswordRequest;

import com.bizos.core.identity.api.dto.response.ChangePasswordResponse;

import com.bizos.core.identity.application.model.PasswordChangeCredentialSnapshot;

import com.bizos.core.identity.domain.exception.ChangePasswordException;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.shared.ratelimit.exception.RateLimitExceededException;
import com.bizos.shared.ratelimit.exception.RateLimitUnavailableException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class ChangePasswordServiceTest {

    private static final String USER_PUBLIC_ID =
            "550e8400-e29b-41d4-a716-446655440000";

    private static final String SESSION_PUBLIC_ID =
            "660e8400-e29b-41d4-a716-446655440000";

    private static final String IP_ADDRESS =
            "127.0.0.1";

    private static final String CURRENT_PASSWORD =
            "CurrentTestPassword123!";

    private static final String NEW_PASSWORD =
            "NewTestPassword123!";

    private static final String CURRENT_HASH =
            "stored-password-hash";

    private static final String NEW_HASH =
            "new-password-hash";

    private ChangePasswordRequestValidator requestValidator;

    private ChangePasswordRateLimitService rateLimitService;

    private ChangePasswordCredentialService credentialService;

    private PasswordEncoder passwordEncoder;

    private ChangePasswordTransactionService transactionService;

    private ChangePasswordService service;

    private PasswordChangeCredentialSnapshot snapshot;

    private ChangePasswordRequest request;

    @BeforeEach
    void setUp() {

        requestValidator = mock(
                ChangePasswordRequestValidator.class
        );

        rateLimitService = mock(
                ChangePasswordRateLimitService.class
        );

        credentialService = mock(
                ChangePasswordCredentialService.class
        );

        passwordEncoder = mock(
                PasswordEncoder.class
        );

        transactionService = mock(
                ChangePasswordTransactionService.class
        );

        service = new ChangePasswordService(
                requestValidator,

                rateLimitService,

                credentialService,

                passwordEncoder,

                transactionService
        );

        snapshot = new PasswordChangeCredentialSnapshot(
                1L,

                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                CURRENT_HASH,

                Instant.parse("2026-12-01T08:00:00Z")
        );

        request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        when(credentialService.loadCredential(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID
        )).thenReturn(snapshot);

        when(passwordEncoder.matches(
                CURRENT_PASSWORD,

                CURRENT_HASH
        )).thenReturn(true);

        when(passwordEncoder.matches(
                NEW_PASSWORD,

                CURRENT_HASH
        )).thenReturn(false);

        when(passwordEncoder.encode(NEW_PASSWORD))
                .thenReturn(NEW_HASH);

        when(transactionService.changePassword(
                snapshot,

                NEW_HASH
        )).thenReturn(
                ChangePasswordResponse.success(2)
        );
    }

    private ChangePasswordResponse execute() {

        return service.changePassword(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                request,

                IP_ADDRESS
        );
    }

    @Test
    void shouldChangePasswordSuccessfully() {

        var response = execute();

        assertTrue(response.passwordChanged());

        assertEquals(
                2,

                response.revokedSessions()
        );

        assertTrue(
                response.reauthenticationRequired()
        );

        var order = inOrder(
                requestValidator,

                rateLimitService,

                credentialService,

                passwordEncoder,

                transactionService
        );

        order.verify(requestValidator)
                .validate(request);

        order.verify(rateLimitService)
                .check(
                        USER_PUBLIC_ID,

                        IP_ADDRESS
                );

        order.verify(credentialService)
                .loadCredential(
                        USER_PUBLIC_ID,

                        SESSION_PUBLIC_ID
                );

        order.verify(passwordEncoder)
                .matches(
                        CURRENT_PASSWORD,

                        CURRENT_HASH
                );

        order.verify(passwordEncoder)
                .matches(
                        NEW_PASSWORD,

                        CURRENT_HASH
                );

        order.verify(passwordEncoder)
                .encode(NEW_PASSWORD);

        order.verify(transactionService)
                .changePassword(
                        snapshot,

                        NEW_HASH
                );
    }

    @Test
    void shouldRejectInvalidRequestBeforeLoadingCredential() {

        doThrow(
                new ChangePasswordException(
                        IdentityErrorCode.INVALID_PASSWORD,

                        "Invalid password"
                )
        ).when(requestValidator).validate(request);

        assertThrows(
                ChangePasswordException.class,

                this::execute
        );

        verifyNoInteractions(
                rateLimitService,

                credentialService,

                passwordEncoder,

                transactionService
        );
    }

    @Test
    void shouldRejectInvalidSessionBeforePasswordVerification() {

        when(credentialService.loadCredential(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID
        )).thenThrow(
                SessionException.invalidSession()
        );

        assertThrows(
                SessionException.class,

                this::execute
        );

        verifyNoInteractions(
                passwordEncoder,

                transactionService
        );
    }

    @Test
    void shouldRejectIncorrectCurrentPassword() {

        when(passwordEncoder.matches(
                CURRENT_PASSWORD,

                CURRENT_HASH
        )).thenReturn(false);

        var exception = assertThrows(
                ChangePasswordException.class,

                this::execute
        );

        assertEquals(
                IdentityErrorCode.INVALID_CURRENT_PASSWORD,

                exception.getErrorCode()
        );

        verify(passwordEncoder, never())
                .encode(anyString());

        verifyNoInteractions(transactionService);
    }

    @Test
    void shouldRejectIdenticalNewPassword() {

        request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                CURRENT_PASSWORD,

                CURRENT_PASSWORD
        );

        var exception = assertThrows(
                ChangePasswordException.class,

                this::execute
        );

        assertEquals(
                IdentityErrorCode.PASSWORD_UNCHANGED,

                exception.getErrorCode()
        );

        verify(passwordEncoder, never())
                .encode(anyString());

        verifyNoInteractions(transactionService);
    }

    @Test
    void shouldRejectNewPasswordMatchingStoredCredential() {

        when(passwordEncoder.matches(
                NEW_PASSWORD,

                CURRENT_HASH
        )).thenReturn(true);

        var exception = assertThrows(
                ChangePasswordException.class,

                this::execute
        );

        assertEquals(
                IdentityErrorCode.PASSWORD_UNCHANGED,

                exception.getErrorCode()
        );

        verify(passwordEncoder, never())
                .encode(anyString());

        verifyNoInteractions(transactionService);
    }

    @Test
    void shouldNotStartTransactionWhenEncodingFails() {

        when(passwordEncoder.encode(NEW_PASSWORD))
                .thenThrow(
                        new IllegalStateException(
                                "Encoding failed"
                        )
                );

        assertThrows(
                IllegalStateException.class,

                this::execute
        );

        verifyNoInteractions(transactionService);
    }

    @Test
    void shouldPropagateTransactionFailure() {

        when(transactionService.changePassword(
                snapshot,

                NEW_HASH
        )).thenThrow(
                SessionException.invalidSession()
        );

        assertThrows(
                SessionException.class,

                this::execute
        );

        verify(transactionService, times(1))
                .changePassword(
                        snapshot,

                        NEW_HASH
                );
    }

    @Test
    void shouldRejectRateLimitedRequestBeforeCredentialVerification() {

        doThrow(
                new RateLimitExceededException(60)
        ).when(rateLimitService).check(
                USER_PUBLIC_ID,

                IP_ADDRESS
        );

        assertThrows(
                RateLimitExceededException.class,

                this::execute
        );

        verifyNoInteractions(
                credentialService,

                passwordEncoder,

                transactionService
        );
    }

    @Test
    void shouldRejectRequestWhenRateLimiterIsUnavailable() {

        doThrow(
                new RateLimitUnavailableException()
        ).when(rateLimitService).check(
                USER_PUBLIC_ID,

                IP_ADDRESS
        );

        assertThrows(
                RateLimitUnavailableException.class,

                this::execute
        );

        verifyNoInteractions(
                credentialService,

                passwordEncoder,

                transactionService
        );
    }
}