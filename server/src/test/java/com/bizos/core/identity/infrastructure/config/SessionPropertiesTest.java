package com.bizos.core.identity.infrastructure.config;

import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

class SessionPropertiesTest {

    @Test
    void shouldAcceptThirtyDays() {
        SessionProperties properties =
                new SessionProperties(Duration.ofDays(30));

        assertEquals(
                Duration.ofDays(30),
                properties.ttl()
        );
    }

    @Test
    void shouldAcceptShorterDuration() {
        assertDoesNotThrow(
                () -> new SessionProperties(
                        Duration.ofDays(7)
                )
        );
    }

    @Test
    void shouldRejectDurationOverThirtyDays() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new SessionProperties(
                        Duration.ofDays(31)
                )
        );
    }

    @Test
    void shouldRejectZeroDuration() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new SessionProperties(Duration.ZERO)
        );
    }

    @Test
    void shouldRejectNegativeDuration() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new SessionProperties(
                        Duration.ofDays(-1)
                )
        );
    }

    @Test
    void shouldRejectNullDuration() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new SessionProperties(null)
        );
    }
}