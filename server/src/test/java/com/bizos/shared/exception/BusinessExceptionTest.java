package com.bizos.shared.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.*;

class BusinessExceptionTest {

    @Test
    void shouldCreateExceptionWithDefaultMessage() {
        BusinessException exception = new BusinessException(
                ErrorCode.RESOURCE_NOT_FOUND
        );

        assertEquals(
                ErrorCode.RESOURCE_NOT_FOUND,
                exception.getErrorCode()
        );

        assertEquals(
                "Resource not found",
                exception.getMessage()
        );
    }

    @Test
    void shouldCreateExceptionWithCustomMessage() {
        BusinessException exception = new BusinessException(
                ErrorCode.CONFLICT,
                "Order already paid"
        );

        assertEquals(
                ErrorCode.CONFLICT,
                exception.getErrorCode()
        );

        assertEquals(
                "Order already paid",
                exception.getMessage()
        );
    }

    @Test
    void shouldCreateExceptionWithCause() {
        RuntimeException cause =
                new RuntimeException("Original error");

        BusinessException exception = new BusinessException(
                ErrorCode.INTERNAL_SERVER_ERROR,
                "Operation failed",
                cause
        );

        assertEquals(
                ErrorCode.INTERNAL_SERVER_ERROR,
                exception.getErrorCode()
        );

        assertEquals("Operation failed", exception.getMessage());
        assertSame(cause, exception.getCause());
    }

    @Test
    void shouldReturnCorrectHttpStatus() {
        BusinessException exception = new BusinessException(
                ErrorCode.FORBIDDEN
        );

        assertEquals(
                HttpStatus.FORBIDDEN,
                exception.getErrorCode().getStatus()
        );
    }

    @Test
    void shouldBeRuntimeException() {
        BusinessException exception = new BusinessException(
                ErrorCode.BAD_REQUEST
        );

        assertInstanceOf(RuntimeException.class, exception);
    }

    @Test
    void shouldThrowBusinessException() {
        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> {
                    throw new BusinessException(
                            ErrorCode.RESOURCE_NOT_FOUND
                    );
                }
        );

        assertEquals(
                ErrorCode.RESOURCE_NOT_FOUND,
                exception.getErrorCode()
        );
    }

    @Test
    void shouldRejectNullErrorCode() {
        assertThrows(
                NullPointerException.class,
                () -> new BusinessException(null)
        );
    }
}