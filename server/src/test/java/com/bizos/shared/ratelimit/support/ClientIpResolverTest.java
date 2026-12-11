package com.bizos.shared.ratelimit.support;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ClientIpResolverTest {

    private final ClientIpResolver resolver =
            new ClientIpResolver();

    @Test
    void shouldResolveRemoteAddress() {
        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setRemoteAddr("192.0.2.10");

        assertEquals(
                "192.0.2.10",
                resolver.resolve(request)
        );
    }

    @Test
    void shouldIgnoreForgedForwardedHeader() {
        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setRemoteAddr("192.0.2.10");
        request.addHeader(
                "X-Forwarded-For",
                "192.0.2.20"
        );

        assertEquals(
                "192.0.2.10",
                resolver.resolve(request)
        );
    }

    @Test
    void shouldNormalizeIpv6Loopback() {
        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setRemoteAddr("::1");

        assertEquals(
                "127.0.0.1",
                resolver.resolve(request)
        );
    }
}