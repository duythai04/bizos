package com.bizos.core.identity.api.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Locale;

public record ForgotPasswordRequest(

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        @Size(
                max = 254,
                message = "Email must not exceed 254 characters"
        )
        String email

) {

    public ForgotPasswordRequest {
        if (email != null) {
            email = email.strip()
                    .toLowerCase(Locale.ROOT);
        }
    }

    @Override
    public String toString() {
        return "ForgotPasswordRequest[email=REDACTED]";
    }
}