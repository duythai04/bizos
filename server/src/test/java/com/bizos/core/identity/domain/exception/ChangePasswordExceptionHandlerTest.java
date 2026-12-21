package com.bizos.core.identity.domain.exception;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.junit.jupiter.api.Assertions.*;

class ChangePasswordExceptionHandlerTest {

    private ChangePasswordExceptionHandler handler;

    private MockHttpServletRequest request;

    @BeforeEach
    void setUp() {

        handler = new ChangePasswordExceptionHandler();

        request = new MockHttpServletRequest(
                "POST",

                "/api/v1/auth/change-password"
        );
    }

    private void assertBadRequest(
            ChangePasswordException exception,

            String expectedCode
    ) {

        var response = handler.handleChangePasswordException(
                exception,

                request
        );

        assertEquals(
                HttpStatus.BAD_REQUEST,

                response.getStatusCode()
        );

        assertEquals(
                "no-store",

                response.getHeaders().getCacheControl()
        );

        var body = response.getBody();

        assertNotNull(body);

        assertFalse(body.success());

        assertEquals(
                expectedCode,

                body.code()
        );

        assertEquals(
                "/api/v1/auth/change-password",

                body.path()
        );

        assertNotNull(body.timestamp());
    }

    @Test
    void shouldHandleInvalidCurrentPassword() {

        assertBadRequest(
                ChangePasswordException.invalidCurrentPassword(),

                "INVALID_CURRENT_PASSWORD"
        );
    }

    @Test
    void shouldHandleInvalidPassword() {

        assertBadRequest(
                new ChangePasswordException(
                        IdentityErrorCode.INVALID_PASSWORD,

                        "Password is too short"
                ),

                "INVALID_PASSWORD"
        );
    }

    @Test
    void shouldHandlePasswordMismatch() {

        assertBadRequest(
                new ChangePasswordException(
                        IdentityErrorCode.PASSWORD_MISMATCH,

                        "Passwords do not match"
                ),

                "PASSWORD_MISMATCH"
        );
    }

    @Test
    void shouldHandleUnchangedPassword() {

        assertBadRequest(
                ChangePasswordException.passwordUnchanged(),

                "PASSWORD_UNCHANGED"
        );
    }

    @Test
    void shouldHideUnexpectedInternalErrors() {

        var response = handler.handleChangePasswordException(
                new ChangePasswordException(
                        IdentityErrorCode.USER_NOT_FOUND,

                        "Internal confidential details"
                ),

                request
        );

        assertEquals(
                HttpStatus.INTERNAL_SERVER_ERROR,

                response.getStatusCode()
        );

        var body = response.getBody();

        assertNotNull(body);

        assertEquals(
                "INTERNAL_SERVER_ERROR",

                body.code()
        );

        assertEquals(
                "An unexpected error occurred",

                body.message()
        );

        assertFalse(
                body.message().contains(
                        "Internal confidential details"
                )
        );
    }
}