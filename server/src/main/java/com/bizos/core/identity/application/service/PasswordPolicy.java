package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.RegistrationException;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

@Component
public class PasswordPolicy {

    private static final int MIN_LENGTH = 12;
    private static final int MAX_BYTES = 72;

    public void validate(
            String password,
            String confirmPassword
    ) {
        if (password == null || password.isBlank()) {
            throw new RegistrationException(
                    IdentityErrorCode.INVALID_PASSWORD,
                    "Password is required"
            );
        }

        if (password.codePointCount(0, password.length())
                < MIN_LENGTH) {
            throw new RegistrationException(
                    IdentityErrorCode.INVALID_PASSWORD,
                    "Password must contain at least 12 characters"
            );
        }

        int byteLength = password
                .getBytes(StandardCharsets.UTF_8)
                .length;

        if (byteLength > MAX_BYTES) {
            throw new RegistrationException(
                    IdentityErrorCode.INVALID_PASSWORD,
                    "Password must not exceed 72 UTF-8 bytes"
            );
        }

        if (!password.equals(confirmPassword)) {
            throw new RegistrationException(
                    IdentityErrorCode.PASSWORD_MISMATCH,
                    "Passwords do not match"
            );
        }
    }
}