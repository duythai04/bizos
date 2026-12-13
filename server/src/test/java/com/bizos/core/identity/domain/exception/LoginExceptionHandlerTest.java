package com.bizos.core.identity.domain.exception;

import com.bizos.shared.response.ErrorResponse;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class LoginExceptionHandlerTest {

    private LoginExceptionHandler handler;
    private MockHttpServletRequest request;

    @BeforeEach
    void setUp() {
        handler = new LoginExceptionHandler();

        request = new MockHttpServletRequest(
                "POST",
                "/api/v1/auth/login"
        );
    }

    @Test
    void shouldReturnUnauthorizedForInvalidCredentials() {
        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        LoginException.invalidCredentials(),
                        request
                );

        assertEquals(
                HttpStatus.UNAUTHORIZED,
                response.getStatusCode()
        );

        assertEquals(
                "INVALID_CREDENTIALS",
                response.getBody().code()
        );
    }

    @Test
    void shouldReturnForbiddenForUnverifiedEmail() {
        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        LoginException.emailNotVerified(),
                        request
                );

        assertEquals(
                HttpStatus.FORBIDDEN,
                response.getStatusCode()
        );

        assertEquals(
                "EMAIL_NOT_VERIFIED",
                response.getBody().code()
        );
    }

    @Test
    void shouldReturnForbiddenForSuspendedAccount() {
        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        LoginException.accountSuspended(),
                        request
                );

        assertEquals(
                HttpStatus.FORBIDDEN,
                response.getStatusCode()
        );

        assertEquals(
                "ACCOUNT_SUSPENDED",
                response.getBody().code()
        );
    }

    @Test
    void shouldReturnForbiddenForDisabledAccount() {
        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        LoginException.accountDisabled(),
                        request
                );

        assertEquals(
                HttpStatus.FORBIDDEN,
                response.getStatusCode()
        );

        assertEquals(
                "ACCOUNT_DISABLED",
                response.getBody().code()
        );
    }

    @Test
    void shouldReturnStandardErrorResponse() {
        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        LoginException.invalidCredentials(),
                        request
                );

        ErrorResponse body = response.getBody();

        assertNotNull(body);
        assertFalse(body.success());

        assertEquals(
                "INVALID_CREDENTIALS",
                body.code()
        );

        assertEquals(
                "Invalid email or password",
                body.message()
        );

        assertEquals(
                "/api/v1/auth/login",
                body.path()
        );

        assertTrue(body.errors().isEmpty());
        assertNotNull(body.timestamp());
    }

    @Test
    void shouldPreventCaching() {
        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        LoginException.invalidCredentials(),
                        request
                );

        assertEquals(
                "no-store",
                response.getHeaders().getCacheControl()
        );
    }

    @Test
    void shouldNotIssueRefreshCookie() {
        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        LoginException.invalidCredentials(),
                        request
                );

        assertFalse(
        response.getHeaders()
                .containsHeader("Set-Cookie")
);
    }

    @Test
    void shouldNotExposeSensitiveExceptionMessage() {
        LoginException exception = new LoginException(
                IdentityErrorCode.INVALID_CREDENTIALS,
                "Sensitive password hash and database information"
        );

        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        exception,
                        request
                );

        assertEquals(
                "Invalid email or password",
                response.getBody().message()
        );

        assertFalse(
                response.getBody().toString()
                        .contains("Sensitive")
        );
    }

    @Test
    void shouldHandleUnexpectedIdentityErrorCode() {
        LoginException exception = new LoginException(
                IdentityErrorCode.USER_NOT_FOUND,
                "Internal database information"
        );

        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        exception,
                        request
                );

        assertEquals(
                HttpStatus.INTERNAL_SERVER_ERROR,
                response.getStatusCode()
        );

        assertEquals(
                "INTERNAL_SERVER_ERROR",
                response.getBody().code()
        );

        assertEquals(
                "An unexpected error occurred",
                response.getBody().message()
        );
    }

    @Test
    void shouldGenerateValidTimestamp() {
        Instant before = Instant.now();

        ResponseEntity<ErrorResponse> response =
                handler.handleLoginException(
                        LoginException.invalidCredentials(),
                        request
                );

        Instant after = Instant.now();

        Instant timestamp =
                response.getBody().timestamp();

        assertFalse(timestamp.isBefore(before));
        assertFalse(timestamp.isAfter(after));
    }

    @Test
    void shouldReturnSameMessageForDifferentCredentialErrors() {
        LoginException unknownEmail = new LoginException(
                IdentityErrorCode.INVALID_CREDENTIALS,
                "Email does not exist"
        );

        LoginException wrongPassword = new LoginException(
                IdentityErrorCode.INVALID_CREDENTIALS,
                "Password does not match"
        );

        ErrorResponse first =
                handler.handleLoginException(
                        unknownEmail,
                        request
                ).getBody();

        ErrorResponse second =
                handler.handleLoginException(
                        wrongPassword,
                        request
                ).getBody();

        assertEquals(first.code(), second.code());
        assertEquals(first.message(), second.message());
        assertEquals(first.success(), second.success());
    }

    @Test
    void shouldPreventCachingForAllLoginErrors() {
        for (LoginException exception : new LoginException[]{
                LoginException.invalidCredentials(),
                LoginException.emailNotVerified(),
                LoginException.accountSuspended(),
                LoginException.accountDisabled()
        }) {
            ResponseEntity<ErrorResponse> response =
                    handler.handleLoginException(
                            exception,
                            request
                    );

            assertEquals(
                    "no-store",
                    response.getHeaders().getCacheControl()
            );
        }
    }
}