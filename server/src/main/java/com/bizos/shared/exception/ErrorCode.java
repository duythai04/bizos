package com.bizos.shared.exception;

import org.springframework.http.HttpStatus;

public enum ErrorCode {

    BAD_REQUEST(
            HttpStatus.BAD_REQUEST,
            "Invalid request"
    ),

    VALIDATION_ERROR(
            HttpStatus.BAD_REQUEST,
            "Validation failed"
    ),

    UNAUTHORIZED(
            HttpStatus.UNAUTHORIZED,
            "Authentication required"
    ),

    FORBIDDEN(
            HttpStatus.FORBIDDEN,
            "Access denied"
    ),

    RESOURCE_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "Resource not found"
    ),

    METHOD_NOT_ALLOWED(
            HttpStatus.METHOD_NOT_ALLOWED,
            "Request method not allowed"
    ),

    CONFLICT(
            HttpStatus.CONFLICT,
            "Resource conflict"
    ),

    RESOURCE_ALREADY_EXISTS(
            HttpStatus.CONFLICT,
            "Resource already exists"
    ),

    UNSUPPORTED_MEDIA_TYPE(
            HttpStatus.UNSUPPORTED_MEDIA_TYPE,
            "Unsupported media type"
    ),

    TOO_MANY_REQUESTS(
            HttpStatus.TOO_MANY_REQUESTS,
            "Too many requests"
    ),

    INTERNAL_SERVER_ERROR(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "An unexpected error occurred"
    ),

    SERVICE_UNAVAILABLE(
            HttpStatus.SERVICE_UNAVAILABLE,
            "Service temporarily unavailable"
    );

    private final HttpStatus status;
    private final String message;

    ErrorCode(HttpStatus status, String message) {
        this.status = status;
        this.message = message;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }
}