package com.bizos.core.identity.api.dto.response;

import com.bizos.core.identity.domain.enums.UserStatus;

public record VerifyEmailResponse(
        boolean emailVerified,
        UserStatus status
) {

    public static VerifyEmailResponse success() {
        return new VerifyEmailResponse(
                true,
                UserStatus.ACTIVE
        );
    }
}