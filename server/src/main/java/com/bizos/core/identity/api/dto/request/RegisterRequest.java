package com.bizos.core.identity.api.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 150,
                message = "Full name must contain 2 to 150 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        @Size(max = 254, message = "Email is too long")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 12, max = 72,
                message = "Password must contain 12 to 72 characters")
        String password,

        @NotBlank(message = "Password confirmation is required")
        @Size(max = 72, message = "Password confirmation is too long")
        String confirmPassword
) {
    @Override
    public String toString() {
        return "RegisterRequest[credentials=REDACTED]";
    }
}