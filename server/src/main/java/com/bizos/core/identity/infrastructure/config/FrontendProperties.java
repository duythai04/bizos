package com.bizos.core.identity.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.net.URI;

@ConfigurationProperties(prefix = "bizos.frontend")
public record FrontendProperties(
        String url
) {

    public FrontendProperties {

        if (url == null || url.isBlank()) {
            throw new IllegalArgumentException(
                    "Frontend URL is required"
            );
        }

        URI uri = URI.create(url);

        boolean validScheme =
                "http".equalsIgnoreCase(uri.getScheme())
                || "https".equalsIgnoreCase(uri.getScheme());

        if (!validScheme
                || uri.getHost() == null
                || uri.getUserInfo() != null
                || uri.getQuery() != null
                || uri.getFragment() != null) {
            throw new IllegalArgumentException(
                    "Invalid frontend URL"
            );
        }

        url = url.replaceAll("/+$", "");
    }
}