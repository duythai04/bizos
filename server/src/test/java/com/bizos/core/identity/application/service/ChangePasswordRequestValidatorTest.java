package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.ChangePasswordRequest;

import com.bizos.core.identity.domain.exception.ChangePasswordException;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;

import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validation;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ChangePasswordRequestValidatorTest {

    private static ValidatorFactory factory;

    private ChangePasswordRequestValidator validator;

    private static final String CURRENT_PASSWORD =
            "CurrentTestPassword123!";

    private static final String NEW_PASSWORD =
            "NewTestPassword123!";

    @BeforeAll
    static void initializeValidatorFactory() {

        factory = Validation.buildDefaultValidatorFactory();
    }

    @AfterAll
    static void closeValidatorFactory() {

        factory.close();
    }

    @BeforeEach
    void setUp() {

        validator = new ChangePasswordRequestValidator(
                factory.getValidator(),

                new PasswordPolicy()
        );
    }

    @Test
    void shouldAcceptValidChangePasswordRequest() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertDoesNotThrow(
                () -> validator.validate(request)
        );
    }

    @Test
    void shouldAcceptLegacyCurrentPassword() {

        var request = new ChangePasswordRequest(
                "old123",

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertDoesNotThrow(
                () -> validator.validate(request)
        );
    }

    @Test
    void shouldRejectShortNewPassword() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                "short123",

                "short123"
        );

        var exception = assertThrows(
                ChangePasswordException.class,

                () -> validator.validate(request)
        );

        assertEquals(
                IdentityErrorCode.INVALID_PASSWORD,

                exception.getErrorCode()
        );
    }

    @Test
    void shouldEnforceUnicodeCodePointLength() {

        String password = "😀".repeat(11);

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                password,

                password
        );

        var exception = assertThrows(
                ChangePasswordException.class,

                () -> validator.validate(request)
        );

        assertEquals(
                IdentityErrorCode.INVALID_PASSWORD,

                exception.getErrorCode()
        );
    }

    @Test
    void shouldAcceptValidUnicodePassword() {

        String password = "😀".repeat(12);

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                password,

                password
        );

        assertDoesNotThrow(
                () -> validator.validate(request)
        );
    }

    @Test
    void shouldRejectPasswordMismatch() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                "DifferentPassword123!"
        );

        var exception = assertThrows(
                ChangePasswordException.class,

                () -> validator.validate(request)
        );

        assertEquals(
                IdentityErrorCode.PASSWORD_MISMATCH,

                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectNullRequest() {

        var exception = assertThrows(
                ChangePasswordException.class,

                () -> validator.validate(null)
        );

        assertEquals(
                IdentityErrorCode.INVALID_PASSWORD,

                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectBlankCurrentPassword() {

        var request = new ChangePasswordRequest(
                "   ",

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertThrows(
                ConstraintViolationException.class,

                () -> validator.validate(request)
        );
    }

    @Test
    void shouldRejectOversizedUnicodePassword() {

        String password = "ế".repeat(25);

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                password,

                password
        );

        assertThrows(
                ConstraintViolationException.class,

                () -> validator.validate(request)
        );
    }

    @Test
    void shouldLeavePasswordReuseVerificationToService() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                CURRENT_PASSWORD,

                CURRENT_PASSWORD
        );

        assertDoesNotThrow(
                () -> validator.validate(request)
        );
    }
}