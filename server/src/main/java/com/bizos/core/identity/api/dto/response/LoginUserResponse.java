package com.bizos.core.identity.api.dto.response;

import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.model.User;

import java.util.Objects;

public record LoginUserResponse(

        String publicId,

        String fullName,

        String email,

        String avatarUrl,

        UserStatus status,

        boolean emailVerified

) {

    public static LoginUserResponse from(User user) {
        Objects.requireNonNull(user, "User must not be null");

        return new LoginUserResponse(
                user.getPublicId(),
                user.getFullName(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getStatus(),
                user.isEmailVerified()
        );
    }

    @Override
    public String toString() {
        return "LoginUserResponse[REDACTED]";
    }
}