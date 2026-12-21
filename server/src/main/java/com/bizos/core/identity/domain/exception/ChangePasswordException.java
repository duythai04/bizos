package com.bizos.core.identity.domain.exception;

import java.util.Objects;

public class ChangePasswordException extends RuntimeException {

    private final IdentityErrorCode errorCode;

    public ChangePasswordException(
            IdentityErrorCode errorCode,

            String message
    ) {
        super(message);

        this.errorCode = Objects.requireNonNull(errorCode);
    }

    public IdentityErrorCode getErrorCode() {

        return errorCode;
    }

    public static ChangePasswordException invalidCurrentPassword() {

        return new ChangePasswordException(
                IdentityErrorCode.INVALID_CURRENT_PASSWORD,

                "Current password is incorrect"
        );
    }

    public static ChangePasswordException passwordUnchanged() {

        return new ChangePasswordException(
                IdentityErrorCode.PASSWORD_UNCHANGED,

                "New password must differ from current password"
        );
    }
}