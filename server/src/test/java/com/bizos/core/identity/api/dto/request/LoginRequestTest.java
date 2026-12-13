package com.bizos.core.identity.api.dto.request;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class LoginRequestTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        validatorFactory =
                Validation.buildDefaultValidatorFactory();

        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        validatorFactory.close();
    }

    @Test
    void shouldAcceptValidRequest() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                "ExamplePassword123!"
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldNormalizeEmail() {
        LoginRequest request = new LoginRequest(
                "  OWNER@EXAMPLE.COM  ",
                "ExamplePassword123!"
        );

        assertEquals("owner@example.com", request.email());
        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectInvalidEmail() {
        LoginRequest request = new LoginRequest(
                "invalid-email",
                "ExamplePassword123!"
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectBlankEmail() {
        LoginRequest request = new LoginRequest(
                " ",
                "ExamplePassword123!"
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectNullEmail() {
        LoginRequest request = new LoginRequest(
                null,
                "ExamplePassword123!"
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectEmailLongerThan254Characters() {
        LoginRequest request = new LoginRequest(
                "a".repeat(250) + "@example.com",
                "ExamplePassword123!"
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectBlankPassword() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                " "
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectNullPassword() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                null
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldAcceptPasswordWith72Bytes() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                "a".repeat(72)
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectPasswordWithMoreThan72Bytes() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                "a".repeat(73)
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldAcceptUnicodePasswordWith72Bytes() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                "ế".repeat(24)
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectUnicodePasswordWithMoreThan72Bytes() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                "ế".repeat(25)
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldPreservePasswordExactly() {
        String password = "  ExamplePassword123!  ";

        LoginRequest request = new LoginRequest(
                "owner@example.com",
                password
        );

        assertEquals(password, request.password());
    }

    @Test
    void shouldNotApplyRegistrationMinimumPasswordLength() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                "short"
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldNotExposeSensitiveDataInToString() {
        LoginRequest request = new LoginRequest(
                "owner@example.com",
                "ExamplePassword123!"
        );

        String result = request.toString();

        assertFalse(result.contains("owner@example.com"));
        assertFalse(result.contains("ExamplePassword123!"));
        assertTrue(result.contains("REDACTED"));
    }
}