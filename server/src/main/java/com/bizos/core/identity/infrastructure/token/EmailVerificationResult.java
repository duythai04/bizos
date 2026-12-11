package com.bizos.core.identity.infrastructure.token;

public enum EmailVerificationResult {

    SUCCESS,
    INVALID_TOKEN,
    TOKEN_EXPIRED,
    TOKEN_ALREADY_USED,
    TOKEN_REVOKED,
    ACCOUNT_NOT_ELIGIBLE
}