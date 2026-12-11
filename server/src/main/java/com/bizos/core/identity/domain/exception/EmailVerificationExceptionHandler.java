package com.bizos.core.identity.domain.exception;

import com.bizos.core.identity.api.controller.EmailVerificationController;
import com.bizos.core.identity.infrastructure.token.EmailVerificationResult;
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
import java.util.Map;

@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice(
        assignableTypes = EmailVerificationController.class
)
public class EmailVerificationExceptionHandler {

    @ExceptionHandler(EmailVerificationException.class)
    public ResponseEntity<Map<String, Object>> handleEmailVerificationException(
            EmailVerificationException exception,
            HttpServletRequest request
    ) {
        EmailVerificationResult result = exception.getResult();

        HttpStatus status = resolveStatus(result);

        return ResponseEntity.status(status)
                .cacheControl(CacheControl.noStore())
                .body(Map.of(
                        "success", false,
                        "code", resolveCode(result),
                        "message", resolveMessage(result),
                        "path", request.getRequestURI(),
                        "errors", List.of(),
                        "timestamp", Instant.now().toString()
                ));
    }

    private HttpStatus resolveStatus(
            EmailVerificationResult result
    ) {
        return switch (result) {
            case INVALID_TOKEN,
                 TOKEN_EXPIRED,
                 TOKEN_REVOKED -> HttpStatus.BAD_REQUEST;

            case TOKEN_ALREADY_USED,
                 ACCOUNT_NOT_ELIGIBLE -> HttpStatus.CONFLICT;

            case SUCCESS -> HttpStatus.INTERNAL_SERVER_ERROR;
        };
    }

    private String resolveCode(
            EmailVerificationResult result
    ) {
        return switch (result) {
            case SUCCESS -> "INTERNAL_SERVER_ERROR";
            default -> result.name();
        };
    }

    private String resolveMessage(
            EmailVerificationResult result
    ) {
        return switch (result) {
            case INVALID_TOKEN ->
                    "Invalid verification token";

            case TOKEN_EXPIRED ->
                    "Verification token has expired";

            case TOKEN_ALREADY_USED ->
                    "Verification token has already been used";

            case TOKEN_REVOKED ->
                    "Verification token has been revoked";

            case ACCOUNT_NOT_ELIGIBLE ->
                    "Account is not eligible for email verification";

            case SUCCESS ->
                    "An unexpected error occurred";
        };
    }
}