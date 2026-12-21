package com.bizos.core.identity.domain.exception;

import com.bizos.core.identity.api.controller.ChangePasswordController;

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
        assignableTypes = ChangePasswordController.class
)
public class ChangePasswordExceptionHandler {

    @ExceptionHandler(ChangePasswordException.class)
    public ResponseEntity<ErrorResponse> handleChangePasswordException(
            ChangePasswordException exception,

            HttpServletRequest request
    ) {

        IdentityErrorCode errorCode =
                exception.getErrorCode();

        HttpStatus status = switch (errorCode) {

            case INVALID_CURRENT_PASSWORD,
                 INVALID_PASSWORD,
                 PASSWORD_MISMATCH,
                 PASSWORD_UNCHANGED ->
                    HttpStatus.BAD_REQUEST;

            default ->
                    HttpStatus.INTERNAL_SERVER_ERROR;
        };

        String message = switch (errorCode) {

            case INVALID_CURRENT_PASSWORD ->
                    "Current password is incorrect";

            case INVALID_PASSWORD ->
                    exception.getMessage();

            case PASSWORD_MISMATCH ->
                    "Passwords do not match";

            case PASSWORD_UNCHANGED ->
                    "New password must differ from current password";

            default ->
                    "An unexpected error occurred";
        };

        String code =
                status == HttpStatus.INTERNAL_SERVER_ERROR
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