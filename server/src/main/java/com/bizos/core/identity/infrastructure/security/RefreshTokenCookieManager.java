package com.bizos.core.identity.infrastructure.security;

import com.bizos.core.identity.infrastructure.config.RefreshTokenProperties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;

@Component
public class RefreshTokenCookieManager {

    private final RefreshTokenProperties properties;
    private final boolean secure;

    public RefreshTokenCookieManager(
            RefreshTokenProperties properties,
            @Value("${bizos.security.cookie.secure:false}")
            boolean secure
    ) {
        this.properties = properties;
        this.secure = secure;
    }

    public ResponseCookie create(
            String token,
            Instant expiresAt
    ) {
        Duration maxAge = Duration.between(
                Instant.now(),
                expiresAt
        );

        if (maxAge.isNegative()) {
            maxAge = Duration.ZERO;
        }

        return ResponseCookie
                .from(properties.cookieName(), token)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path(properties.cookiePath())
                .maxAge(maxAge)
                .build();
    }

    public ResponseCookie clear() {
        return ResponseCookie
                .from(properties.cookieName(), "")
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path(properties.cookiePath())
                .maxAge(Duration.ZERO)
                .build();
    }
}