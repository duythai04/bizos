package com.bizos.core.identity.infrastructure.config;

import org.junit.jupiter.api.Test;

import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class CorsConfigTest {

    private final CorsConfig corsConfig =
            new CorsConfig();

    private static final String DEVELOPMENT_ORIGIN =
            "http://localhost:5173";

    private static final String SECOND_ORIGIN =
            "http://127.0.0.1:5173";

    private CorsConfiguration configuration(
            String origins
    ) {

        var source =
                corsConfig.corsConfigurationSource(origins);

        var request = new MockHttpServletRequest(
                "OPTIONS",
                "/api/v1/auth/login"
        );

        var configuration =
                source.getCorsConfiguration(request);

        assertNotNull(configuration);

        return configuration;
    }

    @Test
    void shouldNormalizeAndDeduplicateOrigins() {

        var configuration = configuration(
                DEVELOPMENT_ORIGIN
                        + ", "
                        + SECOND_ORIGIN
                        + ", "
                        + DEVELOPMENT_ORIGIN
        );

        assertEquals(
                List.of(
                        DEVELOPMENT_ORIGIN,
                        SECOND_ORIGIN
                ),

                configuration.getAllowedOrigins()
        );
    }

    @Test
    void shouldAllowCredentialsForConfiguredOrigins() {

        var configuration =
                configuration(DEVELOPMENT_ORIGIN);

        assertEquals(
                Boolean.TRUE,

                configuration.getAllowCredentials()
        );

        assertEquals(
                DEVELOPMENT_ORIGIN,

                configuration.checkOrigin(
                        DEVELOPMENT_ORIGIN
                )
        );
    }

    @Test
    void shouldRejectUntrustedOrigins() {

        var configuration =
                configuration(DEVELOPMENT_ORIGIN);

        assertNull(
                configuration.checkOrigin(
                        "https://untrusted.example"
                )
        );
    }

    @Test
    void shouldExposeRetryAfterAndRequestId() {

        var configuration =
                configuration(DEVELOPMENT_ORIGIN);

        var exposedHeaders =
                configuration.getExposedHeaders();

        assertNotNull(exposedHeaders);

        assertTrue(
                exposedHeaders.contains(
                        HttpHeaders.RETRY_AFTER
                )
        );

        assertTrue(
                exposedHeaders.contains(
                        "X-Request-ID"
                )
        );
    }

    @Test
    void shouldRejectEmptyOrigins() {

        assertThrows(
                IllegalArgumentException.class,

                () -> configuration("")
        );

        assertThrows(
                IllegalArgumentException.class,

                () -> configuration(" , ")
        );
    }

    @Test
    void shouldRejectWildcardOrigins() {

        assertThrows(
                IllegalArgumentException.class,

                () -> configuration("*")
        );

        assertThrows(
                IllegalArgumentException.class,

                () -> configuration(
                        DEVELOPMENT_ORIGIN + ",*"
                )
        );
    }

    @Test
    void shouldRejectOpaqueOrigin() {

        assertThrows(
                IllegalArgumentException.class,

                () -> configuration("null")
        );
    }
}