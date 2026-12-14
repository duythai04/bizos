package com.bizos.core.identity.api.dto.response;

public record SessionRevocationResponse(
        String publicId,
        boolean revoked,
        boolean current
) {
}