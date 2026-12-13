package com.bizos.core.identity.application.model;

public record SessionClientContext(

        String ipAddress,

        String userAgent

) {

    private static final int MAX_IP_LENGTH = 45;
    private static final int MAX_USER_AGENT_LENGTH = 512;

    public SessionClientContext {
        ipAddress = normalize(ipAddress, MAX_IP_LENGTH);
        userAgent = normalize(userAgent, MAX_USER_AGENT_LENGTH);
    }

    private static String normalize(
            String value,
            int maxLength
    ) {
        if (value == null || value.isBlank()) {
            return null;
        }

        String normalized = value
                .replaceAll("\\p{Cntrl}", "")
                .strip();

        if (normalized.isEmpty()) {
            return null;
        }

        int codePointCount = normalized.codePointCount(
                0,
                normalized.length()
        );

        if (codePointCount <= maxLength) {
            return normalized;
        }

        int endIndex = normalized.offsetByCodePoints(
                0,
                maxLength
        );

        return normalized.substring(0, endIndex);
    }

    @Override
    public String toString() {
        return "SessionClientContext[REDACTED]";
    }
}