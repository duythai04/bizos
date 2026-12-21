package com.bizos.core.identity.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(

        @NotBlank(message = "Full name is required")
        @Size(
                min = 2,
                max = 150,
                message = "Full name must contain 2 to 150 characters"
        )
        @Pattern(
                regexp = "[^\\p{Cc}]+",
                message = "Full name contains invalid characters"
        )
        String fullName,

        @Size(
                max = 20,
                message = "Phone number is too long"
        )
        @Pattern(
                regexp = "\\+?[0-9]{7,15}",
                message = "Invalid phone number"
        )
        String phoneNumber

) {

    public UpdateProfileRequest {
        fullName = normalize(fullName);

        phoneNumber = normalize(phoneNumber);
    }

    private static String normalize(String value) {
        if (value == null) {
            return null;
        }

        String normalized = value.strip();

        return normalized.isEmpty()
                ? null
                : normalized;
    }

    @Override
    public String toString() {
        return "UpdateProfileRequest[REDACTED]";
    }
}