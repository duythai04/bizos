package com.bizos.core.identity.application.model;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class IssuedRefreshTokenTest {

    private static final String RAW_TOKEN =
            "a".repeat(43);

    private static final Instant EXPIRES_AT =
            Instant.now().plusSeconds(3600);

    @Test
    void shouldCreateValidToken() {
        IssuedRefreshToken token =
                new IssuedRefreshToken(
                        RAW_TOKEN,
                        EXPIRES_AT
                );

        assertEquals(RAW_TOKEN, token.rawToken());
        assertEquals(EXPIRES_AT, token.expiresAt());
    }

    @Test
    void shouldRejectNullToken() {
        assertThrows(
                NullPointerException.class,
                () -> new IssuedRefreshToken(
                        null,
                        EXPIRES_AT
                )
        );
    }

    @Test
    void shouldRejectNullExpiration() {
        assertThrows(
                NullPointerException.class,
                () -> new IssuedRefreshToken(
                        RAW_TOKEN,
                        null
                )
        );
    }

    @Test
    void shouldRejectShortToken() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new IssuedRefreshToken(
                        "a".repeat(42),
                        EXPIRES_AT
                )
        );
    }

    @Test
    void shouldRejectLongToken() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new IssuedRefreshToken(
                        "a".repeat(44),
                        EXPIRES_AT
                )
        );
    }

    @Test
    void shouldRejectInvalidCharacters() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new IssuedRefreshToken(
                        "a".repeat(42) + "+",
                        EXPIRES_AT
                )
        );
    }

    @Test
    void shouldNotExposeRawTokenInToString() {
        IssuedRefreshToken token =
                new IssuedRefreshToken(
                        RAW_TOKEN,
                        EXPIRES_AT
                );

        assertFalse(
                token.toString().contains(RAW_TOKEN)
        );

        assertTrue(
                token.toString().contains("REDACTED")
        );
    }
}