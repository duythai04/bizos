package com.bizos.core.identity.infrastructure.mail;

import com.bizos.core.identity.infrastructure.config.FrontendProperties;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class VerificationLinkBuilderTest {

    private static final String TOKEN = "A".repeat(43);

    @Test
    void shouldBuildVerificationLink() {

        var properties = new FrontendProperties(
                "http://localhost:5173"
        );

        var builder = new VerificationLinkBuilder(properties);

        assertEquals(
                "http://localhost:5173/auth/verify-email#token="
                        + TOKEN,
                builder.build(TOKEN)
        );
    }

    @Test
    void shouldRemoveTrailingSlash() {

        var properties = new FrontendProperties(
                "http://localhost:5173/"
        );

        var builder = new VerificationLinkBuilder(properties);

        assertEquals(
                "http://localhost:5173/auth/verify-email#token="
                        + TOKEN,
                builder.build(TOKEN)
        );
    }

    @Test
    void shouldRejectInvalidToken() {

        var builder = new VerificationLinkBuilder(
                new FrontendProperties("http://localhost:5173")
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> builder.build("invalid-token")
        );
    }

    @Test
    void shouldRejectNullToken() {

        var builder = new VerificationLinkBuilder(
                new FrontendProperties("http://localhost:5173")
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> builder.build(null)
        );
    }

    @Test
    void shouldRejectInvalidFrontendUrl() {

        assertThrows(
                IllegalArgumentException.class,
                () -> new FrontendProperties("javascript:alert(1)")
        );
    }
}