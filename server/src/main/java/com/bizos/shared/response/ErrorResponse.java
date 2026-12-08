package com.bizos.shared.response;

import com.bizos.shared.exception.ErrorCode;
import com.bizos.shared.exception.ValidationError;

import java.time.Instant;
import java.util.List;

public record ErrorResponse(
        boolean success,
        String code,
        String message,
        String path,
        List<ValidationError> errors,
        Instant timestamp
) {

    public ErrorResponse {
        errors = List.copyOf(errors);
    }

    public static ErrorResponse of(
            ErrorCode errorCode,
            String path
    ) {
        return of(
                errorCode,
                errorCode.getMessage(),
                path
        );
    }

    public static ErrorResponse of(
            ErrorCode errorCode,
            String message,
            String path
    ) {
        return of(
                errorCode,
                message,
                path,
                List.of()
        );
    }

    public static ErrorResponse of(
            ErrorCode errorCode,
            String message,
            String path,
            List<ValidationError> errors
    ) {
        return new ErrorResponse(
                false,
                errorCode.name(),
                message,
                path,
                errors,
                Instant.now()
        );
    }
}