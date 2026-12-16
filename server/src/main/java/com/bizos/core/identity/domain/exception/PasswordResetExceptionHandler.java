package com.bizos.core.identity.domain.exception;

import com.bizos.core.identity.api.controller.ResetPasswordController;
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
@RestControllerAdvice(
        assignableTypes = ResetPasswordController.class
)
public class PasswordResetExceptionHandler {

    @ExceptionHandler(PasswordResetException.class)
    public ResponseEntity<ErrorResponse> handlePasswordResetException(
            PasswordResetException exception,
            HttpServletRequest request
    ) {
        IdentityErrorCode errorCode =
                exception.getErrorCode();

        HttpStatus status = switch (errorCode) {
            case INVALID_TOKEN,
                 INVALID_PASSWORD,
                 PASSWORD_MISMATCH -> HttpStatus.BAD_REQUEST;

            default -> HttpStatus.INTERNAL_SERVER_ERROR;
        };

        String message = switch (errorCode) {
            case INVALID_TOKEN ->
                    "Invalid or expired password reset token";

            case INVALID_PASSWORD ->
                    exception.getMessage();

            case PASSWORD_MISMATCH ->
                    "Passwords do not match";

            default ->
                    "An unexpected error occurred";
        };

        String code = status == HttpStatus.INTERNAL_SERVER_ERROR
                ? "INTERNAL_SERVER_ERROR"
                : errorCode.name();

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