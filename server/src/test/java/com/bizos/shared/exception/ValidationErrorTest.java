package com.bizos.shared.exception;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ValidationErrorTest {

    @Test
    void shouldCreateValidationError() {
        ValidationError error = new ValidationError(
                "name",
                "Product name is required"
        );

        assertEquals("name", error.field());
        assertEquals(
                "Product name is required",
                error.message()
        );
    }

    @Test
    void shouldSupportNestedField() {
        ValidationError error = new ValidationError(
                "address.city",
                "City is required"
        );

        assertEquals("address.city", error.field());
        assertEquals("City is required", error.message());
    }

    @Test
    void shouldSupportMultipleValidationErrors() {
        List<ValidationError> errors = List.of(
                new ValidationError(
                        "email",
                        "Email is invalid"
                ),
                new ValidationError(
                        "password",
                        "Password is too short"
                )
        );

        assertEquals(2, errors.size());
        assertEquals("email", errors.get(0).field());
        assertEquals("password", errors.get(1).field());
    }

    @Test
    void shouldSupportVietnameseMessage() {
        ValidationError error = new ValidationError(
                "name",
                "Tên sản phẩm không được để trống"
        );

        assertEquals(
                "Tên sản phẩm không được để trống",
                error.message()
        );
    }

    @Test
    void shouldSupportRecordEquality() {
        ValidationError first = new ValidationError(
                "email",
                "Email is invalid"
        );

        ValidationError second = new ValidationError(
                "email",
                "Email is invalid"
        );

        assertEquals(first, second);
        assertEquals(first.hashCode(), second.hashCode());
    }
}