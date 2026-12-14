package com.bizos.core.identity.domain.exception;

public class SessionException extends RuntimeException {

    private final IdentityErrorCode errorCode;

    public SessionException(
            IdentityErrorCode errorCode,
            String message
    ) {
        super(message);
        this.errorCode = errorCode;
    }

    public IdentityErrorCode getErrorCode() {
        return errorCode;
    }

    public static SessionException sessionNotFound() {
        return new SessionException(
                IdentityErrorCode.SESSION_NOT_FOUND,
                "Session not found"
        );
    }

    public static SessionException userNotFound() {
        return new SessionException(
                IdentityErrorCode.USER_NOT_FOUND,
                "User not found"
        );
    }

    public static SessionException invalidSession() {
        return new SessionException(
                IdentityErrorCode.SESSION_REVOKED,
                "Invalid or inactive session"
        );
    }
}