package com.bizos.shared.ratelimit.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice
public class RateLimitExceptionHandler {

    @ExceptionHandler(RateLimitExceededException.class)
    public ResponseEntity<Map<String, Object>> handleExceeded(
            RateLimitExceededException exception,
            HttpServletRequest request
    ) {
        return ResponseEntity
                .status(HttpStatus.TOO_MANY_REQUESTS)
                .header(
                        HttpHeaders.RETRY_AFTER,
                        String.valueOf(
                                exception.getRetryAfterSeconds()
                        )
                )
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(createBody(
                        "TOO_MANY_ATTEMPTS",
                        exception.getMessage(),
                        request.getRequestURI()
                ));
    }

    @ExceptionHandler(RateLimitUnavailableException.class)
    public ResponseEntity<Map<String, Object>> handleUnavailable(
            RateLimitUnavailableException exception,
            HttpServletRequest request
    ) {
        return ResponseEntity
                .status(HttpStatus.SERVICE_UNAVAILABLE)
                .header(HttpHeaders.RETRY_AFTER, "5")
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(createBody(
                        "RATE_LIMIT_UNAVAILABLE",
                        "Service temporarily unavailable",
                        request.getRequestURI()
                ));
    }

    private Map<String, Object> createBody(
            String code,
            String message,
            String path
    ) {
        Map<String, Object> body = new LinkedHashMap<>();

        body.put("success", false);
        body.put("code", code);
        body.put("message", message);
        body.put("path", path);
        body.put("errors", List.of());
        body.put("timestamp", Instant.now().toString());

        return body;
    }
}