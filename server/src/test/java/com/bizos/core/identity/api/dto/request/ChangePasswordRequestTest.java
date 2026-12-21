package com.bizos.core.identity.api.dto.request;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ChangePasswordRequestTest {

    private static ValidatorFactory factory;

    private static Validator validator;

    private static final String CURRENT_PASSWORD =
            "CurrentTestPassword123!";

    private static final String NEW_PASSWORD =
            "NewTestPassword123!";

    @BeforeAll
    static void setUp() {

        factory = Validation.buildDefaultValidatorFactory();

        validator = factory.getValidator();
    }

    @AfterAll
    static void tearDown() {

        factory.close();
    }

    private boolean hasViolation(
            ChangePasswordRequest request,

            String property
    ) {

        return validator.validate(request)
                .stream()
                .anyMatch(violation ->
                        violation.getPropertyPath()
                                .toString()
                                .equals(property)
                );
    }

    @Test
    void shouldAcceptValidRequest() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertTrue(
                validator.validate(request).isEmpty()
        );
    }

    @Test
    void shouldRejectNullCurrentPassword() {

        var request = new ChangePasswordRequest(
                null,

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertTrue(
                hasViolation(request, "currentPassword")
        );
    }

    @Test
    void shouldRejectBlankCurrentPassword() {

        var request = new ChangePasswordRequest(
                "   ",

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertTrue(
                hasViolation(request, "currentPassword")
        );
    }

    @Test
    void shouldRejectNullNewPassword() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                null,

                NEW_PASSWORD
        );

        assertTrue(
                hasViolation(request, "newPassword")
        );
    }

    @Test
    void shouldRejectBlankNewPassword() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                "   ",

                NEW_PASSWORD
        );

        assertTrue(
                hasViolation(request, "newPassword")
        );
    }

    @Test
    void shouldRejectNullConfirmPassword() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                null
        );

        assertTrue(
                hasViolation(request, "confirmPassword")
        );
    }

    @Test
    void shouldRejectBlankConfirmPassword() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                "   "
        );

        assertTrue(
                hasViolation(request, "confirmPassword")
        );
    }

    @Test
    void shouldRejectOversizedCurrentPassword() {

        var request = new ChangePasswordRequest(
                "a".repeat(73),

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertTrue(
                hasViolation(request, "currentPassword")
        );
    }

    @Test
    void shouldRejectOversizedNewPassword() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                "a".repeat(73),

                NEW_PASSWORD
        );

        assertTrue(
                hasViolation(request, "newPassword")
        );
    }

    @Test
    void shouldRejectOversizedConfirmPassword() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                "a".repeat(73)
        );

        assertTrue(
                hasViolation(request, "confirmPassword")
        );
    }

    @Test
    void shouldRejectCurrentPasswordExceedingUtf8Limit() {

        var request = new ChangePasswordRequest(
                "ế".repeat(25),

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertTrue(
                hasViolation(
                        request,

                        "currentPasswordByteLengthValid"
                )
        );
    }

    @Test
    void shouldRejectNewPasswordExceedingUtf8Limit() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                "ế".repeat(25),

                NEW_PASSWORD
        );

        assertTrue(
                hasViolation(
                        request,

                        "newPasswordByteLengthValid"
                )
        );
    }

    @Test
    void shouldRejectConfirmPasswordExceedingUtf8Limit() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                "ế".repeat(25)
        );

        assertTrue(
                hasViolation(
                        request,

                        "confirmPasswordByteLengthValid"
                )
        );
    }

    @Test
    void shouldAcceptMaximumAsciiByteLength() {

        String password = "a".repeat(72);

        var request = new ChangePasswordRequest(
                password,

                password,

                password
        );

        assertTrue(
                validator.validate(request).isEmpty()
        );
    }

    @Test
    void shouldAcceptMaximumUnicodeByteLength() {

        String password = "😀".repeat(18);

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                password,

                password
        );

        assertTrue(
                validator.validate(request).isEmpty()
        );
    }

    @Test
    void shouldPreservePasswordWhitespace() {

        String currentPassword =
                " CurrentTestPassword123! ";

        String newPassword =
                " NewTestPassword123! ";

        var request = new ChangePasswordRequest(
                currentPassword,

                newPassword,

                newPassword
        );

        assertEquals(
                currentPassword,

                request.currentPassword()
        );

        assertEquals(
                newPassword,

                request.newPassword()
        );

        assertEquals(
                newPassword,

                request.confirmPassword()
        );
    }

    @Test
    void shouldAcceptShortLegacyCurrentPassword() {

        var request = new ChangePasswordRequest(
                "old123",

                NEW_PASSWORD,

                NEW_PASSWORD
        );

        assertTrue(
                validator.validate(request).isEmpty()
        );
    }

    @Test
    void shouldRedactPasswordsFromToString() {

        var request = new ChangePasswordRequest(
                CURRENT_PASSWORD,

                NEW_PASSWORD,

                "ConfirmTestPassword123!"
        );

        String value = request.toString();

        assertFalse(
                value.contains(CURRENT_PASSWORD)
        );

        assertFalse(
                value.contains(NEW_PASSWORD)
        );

        assertFalse(
                value.contains("ConfirmTestPassword123!")
        );

        assertEquals(
                "ChangePasswordRequest[REDACTED]",

                value
        );
    }
}