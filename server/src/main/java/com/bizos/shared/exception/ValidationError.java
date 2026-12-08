package com.bizos.shared.exception;

public record ValidationError(
        String field,
        String message
) {
}