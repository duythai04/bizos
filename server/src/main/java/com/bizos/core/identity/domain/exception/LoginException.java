package com.bizos.core.identity.domain.exception;

import java.util.Objects;

public class LoginException extends RuntimeException {

    private final IdentityErrorCode errorCode;

    public LoginException(
            IdentityErrorCode errorCode,
            String message
    ) {
        super(message);

        this.errorCode = Objects.requireNonNull(errorCode);
    }

    public IdentityErrorCode getErrorCode() {
        return errorCode;
    }

    public static LoginException invalidCredentials() {
        return new LoginException(
                IdentityErrorCode.INVALID_CREDENTIALS,
                "Invalid email or password"
        );
    }

    public static LoginException emailNotVerified() {
        return new LoginException(
                IdentityErrorCode.EMAIL_NOT_VERIFIED,
                "Please verify your email before logging in"
        );
    }

    public static LoginException accountSuspended() {
        return new LoginException(
                IdentityErrorCode.ACCOUNT_SUSPENDED,
                "Your account has been suspended"
        );
    }

    public static LoginException accountDisabled() {
        return new LoginException(
                IdentityErrorCode.ACCOUNT_DISABLED,
                "Your account has been disabled"
        );
    }
}