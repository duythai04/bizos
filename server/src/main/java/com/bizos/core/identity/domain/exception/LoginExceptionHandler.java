package com.bizos.core.identity.domain.exception;

import com.bizos.core.identity.api.controller.LoginController;
import com.bizos.shared.response.ErrorResponse;

import jakarta.servlet.http.HttpServletRequest;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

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
        assignableTypes = LoginController.class
)
public class LoginExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(LoginExceptionHandler.class);

    @ExceptionHandler(LoginException.class)
    public ResponseEntity<ErrorResponse> handleLoginException(
            LoginException exception,
            HttpServletRequest request
    ) {
        IdentityErrorCode errorCode = exception.getErrorCode();

        HttpStatus status = resolveStatus(errorCode);

        if (status.is5xxServerError()) {
            log.error(
                    "Unexpected login error code at {}: {}",
                    request.getRequestURI(),
                    errorCode.name()
            );
        }

        ErrorResponse response = new ErrorResponse(
                false,
                resolveCode(errorCode),
                resolveMessage(errorCode),
                request.getRequestURI(),
                List.of(),
                Instant.now()
        );

        return ResponseEntity
                .status(status)
                .cacheControl(CacheControl.noStore())
                .body(response);
    }

    private HttpStatus resolveStatus(
            IdentityErrorCode errorCode
    ) {
        return switch (errorCode) {
            case INVALID_CREDENTIALS ->
                    HttpStatus.UNAUTHORIZED;

            case EMAIL_NOT_VERIFIED,
                 ACCOUNT_SUSPENDED,
                 ACCOUNT_DISABLED ->
                    HttpStatus.FORBIDDEN;

            default ->
                    HttpStatus.INTERNAL_SERVER_ERROR;
        };
    }

    private String resolveCode(
            IdentityErrorCode errorCode
    ) {
        return switch (errorCode) {
            case INVALID_CREDENTIALS,
                 EMAIL_NOT_VERIFIED,
                 ACCOUNT_SUSPENDED,
                 ACCOUNT_DISABLED ->
                    errorCode.name();

            default ->
                    "INTERNAL_SERVER_ERROR";
        };
    }

    private String resolveMessage(
            IdentityErrorCode errorCode
    ) {
        return switch (errorCode) {
            case INVALID_CREDENTIALS ->
                    "Invalid email or password";

            case EMAIL_NOT_VERIFIED ->
                    "Please verify your email before logging in";

            case ACCOUNT_SUSPENDED ->
                    "Your account has been suspended";

            case ACCOUNT_DISABLED ->
                    "Your account has been disabled";

            default ->
                    "An unexpected error occurred";
        };
    }
}