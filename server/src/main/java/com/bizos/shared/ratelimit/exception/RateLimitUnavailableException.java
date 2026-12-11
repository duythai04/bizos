package com.bizos.shared.ratelimit.exception;

public class RateLimitUnavailableException
        extends RuntimeException {

    public RateLimitUnavailableException() {
        super("Rate limiting service is temporarily unavailable");
    }

    public RateLimitUnavailableException(Throwable cause) {
        super(
                "Rate limiting service is temporarily unavailable",
                cause
        );
    }
}