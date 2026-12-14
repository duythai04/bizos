package com.bizos.core.identity.application.model;

public record SessionRevocationResult(
        String publicId,
        boolean revoked,
        boolean current
) {
}