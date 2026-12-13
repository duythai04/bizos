package com.bizos.core.identity.domain.exception;

import com.bizos.core.identity.api.controller.RegistrationController;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice(
        assignableTypes = RegistrationController.class
)
public class RegistrationExceptionHandler {

    @ExceptionHandler(RegistrationException.class)
    public ResponseEntity<?> handleRegistrationException(
            RegistrationException exception,
            HttpServletRequest request
    ) {
        HttpStatus status =
                exception.getErrorCode()
                        == IdentityErrorCode.EMAIL_ALREADY_EXISTS
                        ? HttpStatus.CONFLICT
                        : HttpStatus.BAD_REQUEST;

        return ResponseEntity
                .status(status)
                .cacheControl(CacheControl.noStore())
                .body(Map.of(
                        "success", false,
                        "code", exception.getErrorCode().name(),
                        "message", exception.getMessage(),
                        "path", request.getRequestURI(),
                        "errors", List.of(),
                        "timestamp", Instant.now().toString()
                ));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> handleDataIntegrityViolation(
            DataIntegrityViolationException exception,
            HttpServletRequest request
    ) {
        Throwable cause = exception;

        while (cause != null) {
            if (cause instanceof
                    org.hibernate.exception.ConstraintViolationException violation
                    && "uk_users_email".equals(
                            violation.getConstraintName()
                    )) {

                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .cacheControl(CacheControl.noStore())
                        .body(Map.of(
                                "success", false,
                                "code", "EMAIL_ALREADY_EXISTS",
                                "message", "Email is already registered",
                                "path", request.getRequestURI(),
                                "errors", List.of(),
                                "timestamp", Instant.now().toString()
                        ));
            }

            cause = cause.getCause();
        }

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .cacheControl(CacheControl.noStore())
                .body(Map.of(
                        "success", false,
                        "code", "INTERNAL_SERVER_ERROR",
                        "message", "Unable to register account",
                        "path", request.getRequestURI(),
                        "errors", List.of(),
                        "timestamp", Instant.now().toString()
                ));
    }
}