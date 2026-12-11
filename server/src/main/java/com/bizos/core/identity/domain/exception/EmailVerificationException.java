package com.bizos.core.identity.domain.exception;

import com.bizos.core.identity.infrastructure.token.EmailVerificationResult;

public class EmailVerificationException extends RuntimeException {

    private final EmailVerificationResult result;

    public EmailVerificationException(
            EmailVerificationResult result
    ) {
        super("Email verification failed");
        this.result = result;
    }

    public EmailVerificationResult getResult() {
        return result;
    }
}