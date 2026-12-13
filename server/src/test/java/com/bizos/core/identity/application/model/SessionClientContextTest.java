package com.bizos.core.identity.application.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SessionClientContextTest {

    @Test
    void shouldPreserveValidValues() {
        SessionClientContext context =
                new SessionClientContext(
                        "127.0.0.1",
                        "Mozilla/5.0"
                );

        assertEquals("127.0.0.1", context.ipAddress());
        assertEquals("Mozilla/5.0", context.userAgent());
    }

    @Test
    void shouldAcceptNullValues() {
        SessionClientContext context =
                new SessionClientContext(null, null);

        assertNull(context.ipAddress());
        assertNull(context.userAgent());
    }

    @Test
    void shouldNormalizeBlankValues() {
        SessionClientContext context =
                new SessionClientContext(" ", " ");

        assertNull(context.ipAddress());
        assertNull(context.userAgent());
    }

    @Test
    void shouldStripWhitespace() {
        SessionClientContext context =
                new SessionClientContext(
                        " 127.0.0.1 ",
                        " Mozilla/5.0 "
                );

        assertEquals("127.0.0.1", context.ipAddress());
        assertEquals("Mozilla/5.0", context.userAgent());
    }

    @Test
    void shouldLimitIpAddressLength() {
        SessionClientContext context =
                new SessionClientContext(
                        "a".repeat(100),
                        null
                );

        assertEquals(45, context.ipAddress().length());
    }

    @Test
    void shouldLimitUserAgentLength() {
        SessionClientContext context =
                new SessionClientContext(
                        null,
                        "a".repeat(1000)
                );

        assertEquals(512, context.userAgent().length());
    }

    @Test
    void shouldRemoveControlCharacters() {
        SessionClientContext context =
                new SessionClientContext(
                        null,
                        "Mozilla\r\n/5.0"
                );

        assertEquals("Mozilla/5.0", context.userAgent());
    }

    @Test
    void shouldNotExposeClientInformationInToString() {
        SessionClientContext context =
                new SessionClientContext(
                        "127.0.0.1",
                        "Mozilla/5.0"
                );

        assertFalse(
                context.toString().contains("127.0.0.1")
        );

        assertFalse(
                context.toString().contains("Mozilla")
        );
    }
}