package com.bizos.core.identity.api.dto.response;

public record ChangePasswordResponse(

        boolean passwordChanged,

        int revokedSessions,

        boolean reauthenticationRequired

) {

    public ChangePasswordResponse {

        if (!passwordChanged) {
            throw new IllegalArgumentException(
                    "Password must be changed"
            );
        }

        if (revokedSessions < 1) {
            throw new IllegalArgumentException(
                    "At least one session must be revoked"
            );
        }

        if (!reauthenticationRequired) {
            throw new IllegalArgumentException(
                    "Reauthentication is required"
            );
        }
    }

    public static ChangePasswordResponse success(
            int revokedSessions
    ) {
        return new ChangePasswordResponse(
                true,

                revokedSessions,

                true
        );
    }
}