package com.bizos.shared.exception.internal;
import java.util.List;
import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;
import com.bizos.shared.response.ErrorResponse;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.HttpRequestMethodNotSupportedException;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler handler;
    private MockHttpServletRequest request;

    @BeforeEach
    void setUp() {
        handler = new GlobalExceptionHandler();

        request = new MockHttpServletRequest();
        request.setMethod("GET");
        request.setRequestURI("/api/v1/products/100");
    }

    @Test
    void shouldHandleResourceNotFound() {
        BusinessException exception = new BusinessException(
                ErrorCode.RESOURCE_NOT_FOUND,
                "Product not found"
        );

        ResponseEntity<ErrorResponse> response =
                handler.handleBusinessException(exception, request);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());
        assertFalse(response.getBody().success());
        assertEquals("RESOURCE_NOT_FOUND", response.getBody().code());
        assertEquals("Product not found", response.getBody().message());
        assertEquals("/api/v1/products/100", response.getBody().path());
    }

    @Test
    void shouldHandleConflict() {
        BusinessException exception = new BusinessException(
                ErrorCode.CONFLICT,
                "Order already paid"
        );

        ResponseEntity<ErrorResponse> response =
                handler.handleBusinessException(exception, request);

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("CONFLICT", response.getBody().code());
        assertEquals("Order already paid", response.getBody().message());
    }

    @Test
    void shouldHandleForbidden() {
        BusinessException exception =
                new BusinessException(ErrorCode.FORBIDDEN);

        ResponseEntity<ErrorResponse> response =
                handler.handleBusinessException(exception, request);

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("FORBIDDEN", response.getBody().code());
        assertEquals("Access denied", response.getBody().message());
    }

    @Test
    void shouldHandleUnauthorized() {
        BusinessException exception =
                new BusinessException(ErrorCode.UNAUTHORIZED);

        ResponseEntity<ErrorResponse> response =
                handler.handleBusinessException(exception, request);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("UNAUTHORIZED", response.getBody().code());
    }

    @Test
    void shouldHandleUnexpectedException() {
        RuntimeException exception =
                new RuntimeException("Database connection failed");

        ResponseEntity<ErrorResponse> response =
                handler.handleUnexpectedException(exception, request);

        assertEquals(
                HttpStatus.INTERNAL_SERVER_ERROR,
                response.getStatusCode()
        );

        assertNotNull(response.getBody());
        assertEquals("INTERNAL_SERVER_ERROR", response.getBody().code());
        assertEquals(
                "An unexpected error occurred",
                response.getBody().message()
        );
    }

    @Test
    void shouldHideInternalBusinessErrorDetails() {
        BusinessException exception = new BusinessException(
                ErrorCode.INTERNAL_SERVER_ERROR,
                "Sensitive database information"
        );

        ResponseEntity<ErrorResponse> response =
                handler.handleBusinessException(exception, request);

        assertEquals(
                HttpStatus.INTERNAL_SERVER_ERROR,
                response.getStatusCode()
        );

        assertNotNull(response.getBody());
        assertEquals(
                "An unexpected error occurred",
                response.getBody().message()
        );
    }

    @Test
    void shouldHandleMethodNotAllowed() {
        HttpRequestMethodNotSupportedException exception =
                new HttpRequestMethodNotSupportedException(
                        "POST",
                        List.of("GET")
                );

        ResponseEntity<ErrorResponse> response =
                handler.handleMethodNotAllowed(exception, request);

        assertEquals(
                HttpStatus.METHOD_NOT_ALLOWED,
                response.getStatusCode()
        );

        assertNotNull(response.getBody());
        assertEquals("METHOD_NOT_ALLOWED", response.getBody().code());
        assertEquals("GET", response.getHeaders().getFirst("Allow"));
    }

    @Test
    void shouldReturnEmptyValidationErrorsForBusinessException() {
        BusinessException exception =
                new BusinessException(ErrorCode.BAD_REQUEST);

        ResponseEntity<ErrorResponse> response =
                handler.handleBusinessException(exception, request);

        assertNotNull(response.getBody());
        assertNotNull(response.getBody().errors());
        assertTrue(response.getBody().errors().isEmpty());
        assertNotNull(response.getBody().timestamp());
    }
}