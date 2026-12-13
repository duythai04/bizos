package com.bizos.shared.exception.internal;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;
import com.bizos.shared.exception.ValidationError;
import com.bizos.shared.response.ErrorResponse;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponseException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.http.CacheControl;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusinessException(
            BusinessException exception,
            HttpServletRequest request
    ) {
        ErrorCode errorCode = exception.getErrorCode();

        if (errorCode.getStatus().is5xxServerError()) {
            log.error(
                "Business operation failed at {}, error type: {}",
                request.getRequestURI(),
        exception.getClass().getSimpleName()
);

            return buildResponse(
                    errorCode,
                    errorCode.getMessage(),
                    request
            );
        }

        return buildResponse(
                errorCode,
                exception.getMessage(),
                request
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(
            MethodArgumentNotValidException exception,
            HttpServletRequest request
    ) {
        List<ValidationError> errors = exception.getBindingResult()
                .getAllErrors()
                .stream()
                .map(error -> new ValidationError(
                        error instanceof org.springframework.validation.FieldError fieldError
                                ? fieldError.getField()
                                : error.getObjectName(),
                        error.getDefaultMessage()
                ))
                .toList();

        return buildValidationResponse(errors, request);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(
            ConstraintViolationException exception,
            HttpServletRequest request
    ) {
        List<ValidationError> errors = exception
                .getConstraintViolations()
                .stream()
                .map(violation -> new ValidationError(
                        violation.getPropertyPath().toString(),
                        violation.getMessage()
                ))
                .toList();

        return buildValidationResponse(errors, request);
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ErrorResponse> handleMethodValidation(
            HandlerMethodValidationException exception,
            HttpServletRequest request
    ) {
        if (exception.isForReturnValue()) {
            return handleUnexpectedException(exception, request);
        }

        return buildResponse(
                ErrorCode.VALIDATION_ERROR,
                ErrorCode.VALIDATION_ERROR.getMessage(),
                request
        );
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleInvalidJson(
            HttpMessageNotReadableException exception,
            HttpServletRequest request
    ) {
        return buildResponse(
                ErrorCode.BAD_REQUEST,
                "Invalid request body",
                request
        );
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponse> handleMissingParameter(
            MissingServletRequestParameterException exception,
            HttpServletRequest request
    ) {
        return buildResponse(
                ErrorCode.BAD_REQUEST,
                "Missing required parameter: " + exception.getParameterName(),
                request
        );
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(
            MethodArgumentTypeMismatchException exception,
            HttpServletRequest request
    ) {
        return buildResponse(
                ErrorCode.BAD_REQUEST,
                "Invalid parameter: " + exception.getName(),
                request
        );
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(
            NoResourceFoundException exception,
            HttpServletRequest request
    ) {
        return buildResponse(
                ErrorCode.RESOURCE_NOT_FOUND,
                "Endpoint not found",
                request
        );
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorResponse> handleMethodNotAllowed(
            HttpRequestMethodNotSupportedException exception,
            HttpServletRequest request
    ) {
        ErrorCode errorCode = ErrorCode.METHOD_NOT_ALLOWED;

        return ResponseEntity.status(errorCode.getStatus())
                .headers(exception.getHeaders())
                .body(ErrorResponse.of(
                        errorCode,
                        request.getRequestURI()
                ));
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ErrorResponse> handleUnsupportedMediaType(
            HttpMediaTypeNotSupportedException exception,
            HttpServletRequest request
    ) {
        ErrorCode errorCode = ErrorCode.UNSUPPORTED_MEDIA_TYPE;

        return ResponseEntity.status(errorCode.getStatus())
                .headers(exception.getHeaders())
                .body(ErrorResponse.of(
                        errorCode,
                        request.getRequestURI()
                ));
    }

    @ExceptionHandler(ErrorResponseException.class)
    public ResponseEntity<ErrorResponse> handleSpringError(
            ErrorResponseException exception,
            HttpServletRequest request
    ) {
        if (exception.getStatusCode().is5xxServerError()) {
            log.error(
                "Spring request failed at {}, status: {}, error type: {}",
                request.getRequestURI(),
                exception.getStatusCode().value(),
                exception.getClass().getSimpleName()
);
        }

        ErrorResponse response = new ErrorResponse(
                false,
                "HTTP_" + exception.getStatusCode().value(),
                exception.getStatusCode().is5xxServerError()
                        ? "An unexpected error occurred"
                        : "Request failed",
                request.getRequestURI(),
                List.of(),
                java.time.Instant.now()
        );

        return ResponseEntity.status(exception.getStatusCode())
                .headers(exception.getHeaders())
                .body(response);
    }

    @ExceptionHandler(Exception.class)
public ResponseEntity<ErrorResponse> handleUnexpectedException(
        Exception exception,
        HttpServletRequest request
) {
    log.error(
            "Unexpected error at {} {}, error type: {}",
            request.getMethod(),
            request.getRequestURI(),
            exception.getClass().getSimpleName()
    );

    return buildResponse(
            ErrorCode.INTERNAL_SERVER_ERROR,
            ErrorCode.INTERNAL_SERVER_ERROR.getMessage(),
            request
    );
}
    private ResponseEntity<ErrorResponse> buildResponse(
        ErrorCode errorCode,
        String message,
        HttpServletRequest request
) {
    return ResponseEntity
            .status(errorCode.getStatus())
            .cacheControl(CacheControl.noStore())
            .body(ErrorResponse.of(
                    errorCode,
                    message,
                    request.getRequestURI()
            ));
}

    private ResponseEntity<ErrorResponse> buildValidationResponse(
        List<ValidationError> errors,
        HttpServletRequest request
) {
    ErrorCode errorCode = ErrorCode.VALIDATION_ERROR;

    return ResponseEntity
            .status(errorCode.getStatus())
            .cacheControl(CacheControl.noStore())
            .body(ErrorResponse.of(
                    errorCode,
                    errorCode.getMessage(),
                    request.getRequestURI(),
                    errors
            ));
}
}