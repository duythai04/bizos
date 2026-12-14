package com.bizos.core.identity.domain.exception;

import com.bizos.shared.response.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.List;

@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice
public class SessionExceptionHandler {

    @ExceptionHandler(SessionException.class)
    public ResponseEntity<ErrorResponse> handle(
            SessionException exception,
            HttpServletRequest request
    ) {
        HttpStatus status = switch (exception.getErrorCode()) {
            case SESSION_NOT_FOUND -> HttpStatus.NOT_FOUND;

            case USER_NOT_FOUND,
                 SESSION_EXPIRED,
                 SESSION_REVOKED -> HttpStatus.UNAUTHORIZED;

            default -> HttpStatus.INTERNAL_SERVER_ERROR;
        };

        String code = status == HttpStatus.INTERNAL_SERVER_ERROR
                ? "INTERNAL_SERVER_ERROR"
                : exception.getErrorCode().name();

        String message = status == HttpStatus.INTERNAL_SERVER_ERROR
                ? "An unexpected error occurred"
                : exception.getMessage();

        ErrorResponse response = new ErrorResponse(
                false,
                code,
                message,
                request.getRequestURI(),
                List.of(),
                Instant.now()
        );

        return ResponseEntity
                .status(status)
                .cacheControl(CacheControl.noStore())
                .body(response);
    }
}