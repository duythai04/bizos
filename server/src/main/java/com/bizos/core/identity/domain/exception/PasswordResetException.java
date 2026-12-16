package com.bizos.core.identity.domain.exception;

public class PasswordResetException extends RuntimeException {

    private final IdentityErrorCode errorCode;

    public PasswordResetException(
            IdentityErrorCode errorCode,
            String message
    ) {
        super(message);
        this.errorCode = errorCode;
    }

    public IdentityErrorCode getErrorCode() {
        return errorCode;
    }

    public static PasswordResetException invalidToken() {
        return new PasswordResetException(
                IdentityErrorCode.INVALID_TOKEN,
                "Invalid or expired password reset token"
        );
    }
}