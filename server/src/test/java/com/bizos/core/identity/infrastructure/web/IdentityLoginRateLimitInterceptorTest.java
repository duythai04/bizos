package com.bizos.core.identity.infrastructure.web;

import com.bizos.core.identity.application.service.IdentityRateLimitService;
import com.bizos.shared.ratelimit.exception.RateLimitExceededException;
import com.bizos.shared.ratelimit.support.ClientIpResolver;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.servlet.HandlerMapping;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class IdentityLoginRateLimitInterceptorTest {

    private IdentityRateLimitService rateLimitService;
    private ClientIpResolver clientIpResolver;
    private IdentityRateLimitInterceptor interceptor;

    private MockHttpServletRequest request;
    private MockHttpServletResponse response;

    @BeforeEach
    void setUp() {
        rateLimitService = mock(IdentityRateLimitService.class);
        clientIpResolver = mock(ClientIpResolver.class);

        interceptor = new IdentityRateLimitInterceptor(
                rateLimitService,
                clientIpResolver
        );

        request = new MockHttpServletRequest();
        response = new MockHttpServletResponse();

        request.setMethod("POST");
        request.setServletPath("/api/v1/auth/login");

        request.setAttribute(
                HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE,
                "/api/v1/auth/login"
        );

        when(clientIpResolver.resolve(request))
                .thenReturn("127.0.0.1");
    }

    @Test
    void shouldCheckLoginIp() {
        assertTrue(
                interceptor.preHandle(
                        request,
                        response,
                        new Object()
                )
        );

        verify(rateLimitService)
                .checkLoginIp("127.0.0.1");
    }

    @Test
    void shouldRejectRateLimitedLogin() {
        doThrow(new RateLimitExceededException(60))
                .when(rateLimitService)
                .checkLoginIp("127.0.0.1");

        assertThrows(
                RateLimitExceededException.class,
                () -> interceptor.preHandle(
                        request,
                        response,
                        new Object()
                )
        );
    }

    @Test
    void shouldIgnoreGetRequest() {
        request.setMethod("GET");

        assertTrue(
                interceptor.preHandle(
                        request,
                        response,
                        new Object()
                )
        );

        verifyNoInteractions(rateLimitService);
    }

    @Test
    void shouldIgnoreOptionsRequest() {
        request.setMethod("OPTIONS");

        assertTrue(
                interceptor.preHandle(
                        request,
                        response,
                        new Object()
                )
        );

        verifyNoInteractions(rateLimitService);
    }

    @Test
    void shouldSupportServletPathFallback() {
        request.removeAttribute(
                HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE
        );

        interceptor.preHandle(
                request,
                response,
                new Object()
        );

        verify(rateLimitService)
                .checkLoginIp("127.0.0.1");
    }

    @Test
    void shouldPreserveRegistrationRateLimit() {
        request.setAttribute(
                HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE,
                "/api/v1/auth/register"
        );

        interceptor.preHandle(
                request,
                response,
                new Object()
        );

        verify(rateLimitService)
                .checkRegistration("127.0.0.1");

        verify(rateLimitService, never())
                .checkLoginIp(anyString());
    }
}