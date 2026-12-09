package com.bizos.core.identity.domain.exception;

public class RegistrationException extends RuntimeException {

    private final IdentityErrorCode errorCode;

    public RegistrationException(
            IdentityErrorCode errorCode,
            String message
    ) {
        super(message);
        this.errorCode = errorCode;
    }

    public IdentityErrorCode getErrorCode() {
        return errorCode;
    }
}