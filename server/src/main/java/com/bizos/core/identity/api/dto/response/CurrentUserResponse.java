package com.bizos.core.identity.api.dto.response;

import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.model.User;

import java.time.Instant;

public record CurrentUserResponse(
        String publicId,
        String fullName,
        String email,
        String phoneNumber,
        String avatarUrl,
        UserStatus status,
        boolean emailVerified,
        Instant createdAt,
        Instant lastLoginAt
) {
    public static CurrentUserResponse from(User user) {
        return new CurrentUserResponse(
                user.getPublicId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getAvatarUrl(),
                user.getStatus(),
                user.isEmailVerified(),
                user.getCreatedAt(),
                user.getLastLoginAt()
        );
    }
}