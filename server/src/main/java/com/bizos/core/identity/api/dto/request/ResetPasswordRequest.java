package com.bizos.core.identity.api.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.nio.charset.StandardCharsets;

public record ResetPasswordRequest(

        @NotBlank(message = "Reset token is required")
        @Pattern(
                regexp = "^[A-Za-z0-9_-]{43}$",
                message = "Invalid reset token"
        )
        String token,

        @NotBlank(message = "Password is required")
        @Size(
                max = 72,
                message = "Password is too long"
        )
        String password,

        @NotBlank(message = "Confirm password is required")
        @Size(
                max = 72,
                message = "Confirm password is too long"
        )
        String confirmPassword

) {

    @JsonIgnore
    @AssertTrue(message = "Password must not exceed 72 UTF-8 bytes")
    public boolean isPasswordByteLengthValid() {
        return password == null
                || password.getBytes(
                        StandardCharsets.UTF_8
                ).length <= 72;
    }

    @JsonIgnore
    @AssertTrue(message = "Confirm password must not exceed 72 UTF-8 bytes")
    public boolean isConfirmPasswordByteLengthValid() {
        return confirmPassword == null
                || confirmPassword.getBytes(
                        StandardCharsets.UTF_8
                ).length <= 72;
    }

    @Override
    public String toString() {
        return "ResetPasswordRequest[REDACTED]";
    }
}