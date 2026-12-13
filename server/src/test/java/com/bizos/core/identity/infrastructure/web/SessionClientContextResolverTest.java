package com.bizos.core.identity.infrastructure.web;

import com.bizos.core.identity.application.model.SessionClientContext;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.junit.jupiter.api.Assertions.*;

class SessionClientContextResolverTest {

    private final SessionClientContextResolver resolver =
            new SessionClientContextResolver();

    @Test
    void shouldResolveClientContext() {
        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setRemoteAddr("192.0.2.10");
        request.addHeader("User-Agent", "Mozilla/5.0");

        SessionClientContext context =
                resolver.resolve(request);

        assertEquals("192.0.2.10", context.ipAddress());
        assertEquals("Mozilla/5.0", context.userAgent());
    }

    @Test
    void shouldIgnoreUntrustedForwardedHeaders() {
        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setRemoteAddr("192.0.2.10");

        request.addHeader(
                "X-Forwarded-For",
                "198.51.100.100"
        );

        request.addHeader(
                "X-Real-IP",
                "198.51.100.200"
        );

        SessionClientContext context =
                resolver.resolve(request);

        assertEquals("192.0.2.10", context.ipAddress());
    }

    @Test
    void shouldNormalizeShortIpv6Loopback() {
        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setRemoteAddr("::1");

        assertEquals(
                "127.0.0.1",
                resolver.resolve(request).ipAddress()
        );
    }

    @Test
    void shouldNormalizeLongIpv6Loopback() {
        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setRemoteAddr("0:0:0:0:0:0:0:1");

        assertEquals(
                "127.0.0.1",
                resolver.resolve(request).ipAddress()
        );
    }

    @Test
    void shouldAcceptMissingUserAgent() {
        MockHttpServletRequest request =
                new MockHttpServletRequest();

        assertNull(
                resolver.resolve(request).userAgent()
        );
    }
}