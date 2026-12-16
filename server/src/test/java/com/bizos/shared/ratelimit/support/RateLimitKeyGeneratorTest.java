package com.bizos.shared.ratelimit.support;

import com.bizos.shared.ratelimit.config.RateLimitProperties;
import com.bizos.shared.ratelimit.model.RateLimitRule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

class RateLimitKeyGeneratorTest {

    private RateLimitKeyGenerator generator;

    @BeforeEach
    void setUp() {
        RateLimitRule rule = new RateLimitRule(
                5,
                Duration.ofMinutes(15)
        );

        RateLimitProperties properties =
                new RateLimitProperties(
                        "bizos:test",
                        "a".repeat(64),
                        new RateLimitRule(5, Duration.ofMinutes(15)),
                        new RateLimitRule(20, Duration.ofHours(1)),
                        new RateLimitRule(5, Duration.ofHours(1)),
                        new RateLimitRule(1, Duration.ofMinutes(1)),
                        new RateLimitRule(10, Duration.ofMinutes(5)),
                        new RateLimitRule(30, Duration.ofMinutes(5)),
                        new RateLimitRule(10, Duration.ofMinutes(15)),
                        new RateLimitRule(5, Duration.ofMinutes(5)),
                        new RateLimitRule(10, Duration.ofMinutes(15)),
                        new RateLimitRule(5, Duration.ofHours(1)),
                        new RateLimitRule(1, Duration.ofSeconds(60)),
                        new RateLimitRule(10, Duration.ofMinutes(5))
                );

        generator = new RateLimitKeyGenerator(properties);
    }

    @Test
    void shouldGenerateConsistentKey() {
        String first = generator.generate(
                "register:ip",
                "127.0.0.1"
        );

        String second = generator.generate(
                "register:ip",
                "127.0.0.1"
        );

        assertEquals(first, second);
    }

    @Test
    void shouldNotExposeEmail() {
        String email = "test@example.com";

        String key = generator.generate(
                "resend:email",
                email
        );

        assertFalse(key.contains(email));

        assertTrue(
                key.matches(
                        "bizos:test:resend:email:[a-f0-9]{64}"
                )
        );
    }

    @Test
    void shouldSeparateScopes() {
        assertNotEquals(
                generator.generate(
                        "register:ip",
                        "127.0.0.1"
                ),
                generator.generate(
                        "verify:ip",
                        "127.0.0.1"
                )
        );
    }

    @Test
    void shouldSeparateIdentifiers() {
        assertNotEquals(
                generator.generate(
                        "resend:email",
                        "first@example.com"
                ),
                generator.generate(
                        "resend:email",
                        "second@example.com"
                )
        );
    }

    @Test
    void shouldRejectInvalidScope() {
        assertThrows(
                IllegalArgumentException.class,
                () -> generator.generate(
                        "invalid scope",
                        "test"
                )
        );
    }
}