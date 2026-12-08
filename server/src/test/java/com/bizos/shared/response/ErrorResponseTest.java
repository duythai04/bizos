package com.bizos.shared.response;

import com.bizos.shared.exception.ErrorCode;
import com.bizos.shared.exception.ValidationError;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ErrorResponseTest {

    @Test
    void shouldCreateErrorResponseWithDefaultMessage() {
        ErrorResponse response = ErrorResponse.of(
                ErrorCode.RESOURCE_NOT_FOUND,
                "/api/v1/products/100"
        );

        assertFalse(response.success());
        assertEquals("RESOURCE_NOT_FOUND", response.code());
        assertEquals("Resource not found", response.message());
        assertEquals("/api/v1/products/100", response.path());
        assertTrue(response.errors().isEmpty());
        assertNotNull(response.timestamp());
    }

    @Test
    void shouldCreateErrorResponseWithCustomMessage() {
        ErrorResponse response = ErrorResponse.of(
                ErrorCode.RESOURCE_NOT_FOUND,
                "Product not found",
                "/api/v1/products/100"
        );

        assertFalse(response.success());
        assertEquals("RESOURCE_NOT_FOUND", response.code());
        assertEquals("Product not found", response.message());
    }

    @Test
    void shouldCreateValidationErrorResponse() {
        List<ValidationError> errors = List.of(
                new ValidationError(
                        "name",
                        "Product name is required"
                ),
                new ValidationError(
                        "price",
                        "Price must be greater than zero"
                )
        );

        ErrorResponse response = ErrorResponse.of(
                ErrorCode.VALIDATION_ERROR,
                "Validation failed",
                "/api/v1/products",
                errors
        );

        assertFalse(response.success());
        assertEquals("VALIDATION_ERROR", response.code());
        assertEquals("Validation failed", response.message());
        assertEquals(2, response.errors().size());
        assertEquals("name", response.errors().get(0).field());
        assertEquals("price", response.errors().get(1).field());
    }

    @Test
    void shouldReturnEmptyErrorsForBusinessError() {
        ErrorResponse response = ErrorResponse.of(
                ErrorCode.CONFLICT,
                "Order already paid",
                "/api/v1/orders/100"
        );

        assertNotNull(response.errors());
        assertTrue(response.errors().isEmpty());
    }

    @Test
    void shouldProtectErrorsFromExternalModification() {
        List<ValidationError> errors = new ArrayList<>();

        errors.add(
                new ValidationError(
                        "name",
                        "Name is required"
                )
        );

        ErrorResponse response = ErrorResponse.of(
                ErrorCode.VALIDATION_ERROR,
                "Validation failed",
                "/api/v1/products",
                errors
        );

        errors.clear();

        assertEquals(1, response.errors().size());
    }

    @Test
    void shouldPreventModificationOfResponseErrors() {
        ErrorResponse response = ErrorResponse.of(
                ErrorCode.BAD_REQUEST,
                "/api/v1/products"
        );

        assertThrows(
                UnsupportedOperationException.class,
                () -> response.errors().add(
                        new ValidationError(
                                "name",
                                "Name is required"
                        )
                )
        );
    }

    @Test
    void shouldCreateInternalServerErrorResponse() {
        ErrorResponse response = ErrorResponse.of(
                ErrorCode.INTERNAL_SERVER_ERROR,
                "/api/v1/orders"
        );

        assertFalse(response.success());
        assertEquals("INTERNAL_SERVER_ERROR", response.code());
        assertEquals(
                "An unexpected error occurred",
                response.message()
        );
        assertNotNull(response.timestamp());
    }
}