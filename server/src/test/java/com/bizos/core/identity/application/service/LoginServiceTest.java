package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.LoginRequest;
import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.application.model.LoginResult;
import com.bizos.core.identity.application.model.SessionClientContext;
import com.bizos.core.identity.domain.exception.LoginException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class LoginServiceTest {

    private CredentialAuthenticationService authenticationService;
    private LoginTransactionService transactionService;

    private LoginService loginService;
    private IdentityRateLimitService rateLimitService;

    private LoginRequest request;
    private SessionClientContext context;
    private AuthenticatedCredential credential;
    private LoginResult loginResult;

    @BeforeEach
    void setUp() {
        authenticationService =
                mock(CredentialAuthenticationService.class);

        transactionService =
                mock(LoginTransactionService.class);

        rateLimitService = mock(IdentityRateLimitService.class);

loginService = new LoginService(
        authenticationService,
        transactionService,
        rateLimitService
);

        request = new LoginRequest(
                "owner@example.com",
                "ExamplePassword123!"
        );

        context = new SessionClientContext(
                "127.0.0.1",
                "Mozilla/5.0"
        );

        credential = new AuthenticatedCredential(
                1L,
                "user-public-id",
                "password-hash",
                Instant.now()
        );

        loginResult = mock(LoginResult.class);

        when(authenticationService.authenticate(
                request.email(),
                request.password()
        )).thenReturn(credential);

        when(transactionService.completeLogin(
                credential,
                context
        )).thenReturn(loginResult);
    }

    @Test
    void shouldLoginSuccessfully() {
        LoginResult result = loginService.login(
                request,
                context
        );

        assertSame(loginResult, result);
    }

    @Test
    void shouldAuthenticateBeforeCreatingSession() {
        loginService.login(request, context);

        InOrder order = inOrder(
                authenticationService,
                transactionService
        );

        order.verify(authenticationService)
                .authenticate(
                        request.email(),
                        request.password()
                );

        order.verify(transactionService)
                .completeLogin(credential, context);
    }

    @Test
    void shouldRejectInvalidCredentials() {
        when(authenticationService.authenticate(
                request.email(),
                request.password()
        )).thenThrow(LoginException.invalidCredentials());

        assertThrows(
                LoginException.class,
                () -> loginService.login(request, context)
        );

        verifyNoInteractions(transactionService);
    }

    @Test
    void shouldPropagateAccountSuspendedError() {
        when(transactionService.completeLogin(
                credential,
                context
        )).thenThrow(LoginException.accountSuspended());

        assertThrows(
                LoginException.class,
                () -> loginService.login(request, context)
        );
    }

    @Test
    void shouldPropagateTransactionFailure() {
        when(transactionService.completeLogin(
                credential,
                context
        )).thenThrow(
                new IllegalStateException("Login failed")
        );

        assertThrows(
                IllegalStateException.class,
                () -> loginService.login(request, context)
        );
    }

    @Test
    void shouldRejectNullRequest() {
        assertThrows(
                NullPointerException.class,
                () -> loginService.login(null, context)
        );

        verifyNoInteractions(authenticationService);
        verifyNoInteractions(transactionService);
    }

    @Test
    void shouldRejectNullClientContext() {
        assertThrows(
                NullPointerException.class,
                () -> loginService.login(request, null)
        );

        verifyNoInteractions(authenticationService);
        verifyNoInteractions(transactionService);
    }
}