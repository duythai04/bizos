package com.bizos.core.identity.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "bizos.mail")
public record MailProperties(
        String from,
        String fromName
) {
    public MailProperties {
        if (from == null || from.isBlank()) {
            throw new IllegalArgumentException(
                    "Mail sender address is required"
            );
        }

        if (fromName == null || fromName.isBlank()) {
            throw new IllegalArgumentException(
                    "Mail sender name is required"
            );
        }
    }
}