package com.bizos.core.identity.api.dto.request;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.*;

class UpdateProfileRequestTest {

    private static ValidatorFactory factory;

    private static Validator validator;

    @BeforeAll
    static void setUpValidator() {
        factory = Validation.buildDefaultValidatorFactory();

        validator = factory.getValidator();
    }

    @AfterAll
    static void closeValidator() {
        factory.close();
    }

    @Test
    void shouldAcceptValidProfile() {
        var request = new UpdateProfileRequest(
                "Lường Duy Thái",
                "0912345678"
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldAcceptInternationalPhone() {
        var request = new UpdateProfileRequest(
                "BizOS Test Owner",
                "+84912345678"
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldAcceptNullPhone() {
        var request = new UpdateProfileRequest(
                "BizOS Test Owner",
                null
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldNormalizeWhitespace() {
        var request = new UpdateProfileRequest(
                "  Lường Duy Thái  ",
                " 0912345678 "
        );

        assertEquals("Lường Duy Thái", request.fullName());

        assertEquals("0912345678", request.phoneNumber());

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldNormalizeBlankPhoneToNull() {
        var request = new UpdateProfileRequest(
                "BizOS Test Owner",
                "   "
        );

        assertNull(request.phoneNumber());

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectNullFullName() {
        var request = new UpdateProfileRequest(
                null,
                null
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "",
            " ",
            "A",
            "Duy\nThai"
    })
    void shouldRejectInvalidFullName(String fullName) {
        var request = new UpdateProfileRequest(
                fullName,
                null
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldAcceptMaximumFullNameLength() {
        var request = new UpdateProfileRequest(
                "A".repeat(150),
                null
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectLongFullName() {
        var request = new UpdateProfileRequest(
                "A".repeat(151),
                null
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "123",
            "abc123",
            "0912-345-678",
            "++84912345678",
            "1234567890123456"
    })
    void shouldRejectInvalidPhone(String phoneNumber) {
        var request = new UpdateProfileRequest(
                "BizOS Test Owner",
                phoneNumber
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRedactPersonalInformation() {
        var request = new UpdateProfileRequest(
                "BizOS Test Owner",
                "0912345678"
        );

        assertFalse(
                request.toString().contains("BizOS Test Owner")
        );

        assertFalse(
                request.toString().contains("0912345678")
        );
    }
}