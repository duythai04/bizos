package com.bizos.core.identity.application.service;

import com.bizos.shared.ratelimit.config.RateLimitProperties;
import com.bizos.shared.ratelimit.exception.RateLimitExceededException;
import com.bizos.shared.ratelimit.model.RateLimitRequest;
import com.bizos.shared.ratelimit.model.RateLimitResult;
import com.bizos.shared.ratelimit.model.RateLimitRule;
import com.bizos.shared.ratelimit.service.RateLimitService;
import com.bizos.shared.ratelimit.support.RateLimitKeyGenerator;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

class IdentityLoginRateLimitServiceTest {

    private RateLimitService rateLimitService;
    private RateLimitKeyGenerator keyGenerator;
    private RateLimitProperties properties;

    private IdentityRateLimitService service;

    @BeforeEach
    void setUp() {
        rateLimitService = mock(RateLimitService.class);
        keyGenerator = mock(RateLimitKeyGenerator.class);

        properties = new RateLimitProperties(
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

        service = new IdentityRateLimitService(
                rateLimitService,
                keyGenerator,
                properties
        );

        when(keyGenerator.generate(
                "identity:login:ip",
                "127.0.0.1"
        )).thenReturn("login-ip-key");

        when(keyGenerator.generate(
                "identity:login:email",
                "owner@example.com"
        )).thenReturn("login-email-key");

        when(keyGenerator.generate(
                "identity:login:ip-email",
                "127.0.0.1\u0000owner@example.com"
        )).thenReturn("login-ip-email-key");
    }

    @Test
    void shouldAllowLoginIp() {
        when(rateLimitService.acquire(
                any(RateLimitRequest.class)
        )).thenReturn(RateLimitResult.permit());

        assertDoesNotThrow(
                () -> service.checkLoginIp("127.0.0.1")
        );
    }

    @Test
    void shouldRejectRateLimitedIp() {
        when(rateLimitService.acquire(
                any(RateLimitRequest.class)
        )).thenReturn(RateLimitResult.deny(60));

        assertThrows(
                RateLimitExceededException.class,
                () -> service.checkLoginIp("127.0.0.1")
        );
    }

    @Test
    void shouldUseConfiguredIpRule() {
        when(rateLimitService.acquire(
                any(RateLimitRequest.class)
        )).thenReturn(RateLimitResult.permit());

        service.checkLoginIp("127.0.0.1");

        verify(rateLimitService).acquire(
                new RateLimitRequest(
                        "login-ip-key",
                        properties.loginIp()
                )
        );
    }

    @Test
    void shouldAllowLoginIdentity() {
        when(rateLimitService.acquire(anyList()))
                .thenReturn(RateLimitResult.permit());

        assertDoesNotThrow(
                () -> service.checkLoginIdentity(
                        "127.0.0.1",
                        "owner@example.com"
                )
        );
    }

    @Test
    void shouldRejectRateLimitedIdentity() {
        when(rateLimitService.acquire(anyList()))
                .thenReturn(RateLimitResult.deny(120));

        assertThrows(
                RateLimitExceededException.class,
                () -> service.checkLoginIdentity(
                        "127.0.0.1",
                        "owner@example.com"
                )
        );
    }

    @Test
    void shouldNormalizeEmail() {
        when(rateLimitService.acquire(anyList()))
                .thenReturn(RateLimitResult.permit());

        service.checkLoginIdentity(
                "127.0.0.1",
                "  OWNER@EXAMPLE.COM  "
        );

        verify(keyGenerator).generate(
                "identity:login:email",
                "owner@example.com"
        );
    }

    @Test
    void shouldGenerateCombinedIpEmailKey() {
        when(rateLimitService.acquire(anyList()))
                .thenReturn(RateLimitResult.permit());

        service.checkLoginIdentity(
                "127.0.0.1",
                "owner@example.com"
        );

        verify(keyGenerator).generate(
                "identity:login:ip-email",
                "127.0.0.1\u0000owner@example.com"
        );
    }

    @Test
    void shouldAcquireBothIdentityRulesTogether() {
        when(rateLimitService.acquire(anyList()))
                .thenReturn(RateLimitResult.permit());

        service.checkLoginIdentity(
                "127.0.0.1",
                "owner@example.com"
        );

        verify(rateLimitService).acquire(
                List.of(
                        new RateLimitRequest(
                                "login-email-key",
                                properties.loginEmail()
                        ),
                        new RateLimitRequest(
                                "login-ip-email-key",
                                properties.loginIpEmail()
                        )
                )
        );
    }
}