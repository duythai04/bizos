package com.bizos.shared.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.*;

class ErrorCodeTest {

    @Test
    void shouldReturnBadRequestStatus() {
        assertEquals(
                HttpStatus.BAD_REQUEST,
                ErrorCode.BAD_REQUEST.getStatus()
        );
    }

    @Test
    void shouldReturnValidationError() {
        ErrorCode errorCode = ErrorCode.VALIDATION_ERROR;

        assertEquals(HttpStatus.BAD_REQUEST, errorCode.getStatus());
        assertEquals("Validation failed", errorCode.getMessage());
    }

    @Test
    void shouldReturnUnauthorizedStatus() {
        assertEquals(
                HttpStatus.UNAUTHORIZED,
                ErrorCode.UNAUTHORIZED.getStatus()
        );
    }

    @Test
    void shouldReturnForbiddenStatus() {
        assertEquals(
                HttpStatus.FORBIDDEN,
                ErrorCode.FORBIDDEN.getStatus()
        );
    }

    @Test
    void shouldReturnNotFoundStatus() {
        ErrorCode errorCode = ErrorCode.RESOURCE_NOT_FOUND;

        assertEquals(HttpStatus.NOT_FOUND, errorCode.getStatus());
        assertEquals("Resource not found", errorCode.getMessage());
    }

    @Test
    void shouldReturnConflictStatus() {
        assertEquals(
                HttpStatus.CONFLICT,
                ErrorCode.RESOURCE_ALREADY_EXISTS.getStatus()
        );
    }

    @Test
    void shouldReturnInternalServerError() {
        assertEquals(
                HttpStatus.INTERNAL_SERVER_ERROR,
                ErrorCode.INTERNAL_SERVER_ERROR.getStatus()
        );
    }

    @Test
    void shouldHaveValidStatusAndMessageForAllErrorCodes() {
        for (ErrorCode errorCode : ErrorCode.values()) {
            assertNotNull(errorCode.getStatus());
            assertNotNull(errorCode.getMessage());
            assertFalse(errorCode.getMessage().isBlank());
            assertTrue(errorCode.getStatus().isError());
        }
    }
}