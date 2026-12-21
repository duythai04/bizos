package com.bizos.core.identity.api.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.nio.charset.StandardCharsets;

public record ChangePasswordRequest(

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        @NotBlank(message = "Current password is required")
        @Size(
                max = 72,
                message = "Current password is too long"
        )
        String currentPassword,

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        @NotBlank(message = "New password is required")
        @Size(
                max = 72,
                message = "New password is too long"
        )
        String newPassword,

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        @NotBlank(message = "Confirm password is required")
        @Size(
                max = 72,
                message = "Confirm password is too long"
        )
        String confirmPassword

) {

    private static final int MAX_PASSWORD_BYTES = 72;

    @JsonIgnore
    @AssertTrue(
            message = "Current password must not exceed 72 UTF-8 bytes"
    )
    public boolean isCurrentPasswordByteLengthValid() {

        return isValidByteLength(currentPassword);
    }

    @JsonIgnore
    @AssertTrue(
            message = "New password must not exceed 72 UTF-8 bytes"
    )
    public boolean isNewPasswordByteLengthValid() {

        return isValidByteLength(newPassword);
    }

    @JsonIgnore
    @AssertTrue(
            message = "Confirm password must not exceed 72 UTF-8 bytes"
    )
    public boolean isConfirmPasswordByteLengthValid() {

        return isValidByteLength(confirmPassword);
    }

    private static boolean isValidByteLength(
            String password
    ) {

        return password == null
                || password.getBytes(
                        StandardCharsets.UTF_8
                ).length <= MAX_PASSWORD_BYTES;
    }

    @Override
    public String toString() {

        return "ChangePasswordRequest[REDACTED]";
    }
}