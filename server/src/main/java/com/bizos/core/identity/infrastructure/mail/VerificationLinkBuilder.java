package com.bizos.core.identity.infrastructure.mail;

import com.bizos.core.identity.infrastructure.config.FrontendProperties;
import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

@Component
public class VerificationLinkBuilder {

    private static final Pattern TOKEN_PATTERN =
            Pattern.compile("[A-Za-z0-9_-]{43}");

    private final FrontendProperties properties;

    public VerificationLinkBuilder(
            FrontendProperties properties
    ) {
        this.properties = properties;
    }

    public String build(String rawToken) {

        if (rawToken == null
                || !TOKEN_PATTERN.matcher(rawToken).matches()) {
            throw new IllegalArgumentException(
                    "Invalid verification token format"
            );
        }

        return properties.url()
                + "/auth/verify-email#token="
                + rawToken;
    }
}