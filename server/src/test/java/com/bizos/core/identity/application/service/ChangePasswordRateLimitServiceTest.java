package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.core.identity.infrastructure.config.ChangePasswordRateLimitProperties;

import com.bizos.shared.ratelimit.exception.RateLimitExceededException;
import com.bizos.shared.ratelimit.exception.RateLimitUnavailableException;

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
import static org.mockito.Mockito.*;

class ChangePasswordRateLimitServiceTest {

    private static final String USER_PUBLIC_ID =
            "550e8400-e29b-41d4-a716-446655440000";

    private static final String IP_ADDRESS =
            "127.0.0.1";

    private RateLimitService rateLimitService;

    private RateLimitKeyGenerator keyGenerator;

    private ChangePasswordRateLimitService service;

    private RateLimitResult result;

    @BeforeEach
    void setUp() {

        rateLimitService = mock(
                RateLimitService.class
        );

        keyGenerator = mock(
                RateLimitKeyGenerator.class
        );

        result = mock(RateLimitResult.class);

        var properties = new ChangePasswordRateLimitProperties(
                new RateLimitRule(
                        5,

                        Duration.ofMinutes(15)
                ),

                new RateLimitRule(
                        30,

                        Duration.ofMinutes(15)
                )
        );

        service = new ChangePasswordRateLimitService(
                rateLimitService,

                keyGenerator,

                properties
        );

        when(keyGenerator.generate(
                "identity:change-password:account",

                USER_PUBLIC_ID
        )).thenReturn(
                "bizos:change-password:account:test"
        );

        when(keyGenerator.generate(
                "identity:change-password:ip",

                IP_ADDRESS
        )).thenReturn(
                "bizos:change-password:ip:test"
        );

        when(rateLimitService.acquire(anyList()))
                .thenReturn(result);

        when(result.allowed())
                .thenReturn(true);
    }

    @Test
    void shouldCheckAccountAndIpRateLimits() {

        assertDoesNotThrow(
                () -> service.check(
                        USER_PUBLIC_ID,

                        IP_ADDRESS
                )
        );

        verify(keyGenerator).generate(
                "identity:change-password:account",

                USER_PUBLIC_ID
        );

        verify(keyGenerator).generate(
                "identity:change-password:ip",

                IP_ADDRESS
        );

        verify(rateLimitService).acquire(
                argThat(
                        (List<RateLimitRequest> requests) ->
                                requests.size() == 2
                )
        );
    }

    @Test
    void shouldRejectExceededRateLimit() {

        when(result.allowed()).thenReturn(false);

        assertThrows(
                RateLimitExceededException.class,

                () -> service.check(
                        USER_PUBLIC_ID,

                        IP_ADDRESS
                )
        );

        verify(result).retryAfterSeconds();
    }

    @Test
    void shouldRejectMissingUserIdentity() {

        assertThrows(
                SessionException.class,

                () -> service.check(
                        "",

                        IP_ADDRESS
                )
        );

        verifyNoInteractions(
                keyGenerator,

                rateLimitService
        );
    }

    @Test
    void shouldRejectMissingIpAddress() {

        assertThrows(
                RateLimitUnavailableException.class,

                () -> service.check(
                        USER_PUBLIC_ID,

                        ""
                )
        );

        verifyNoInteractions(
                keyGenerator,

                rateLimitService
        );
    }

    @Test
    void shouldPropagateRateLimiterUnavailability() {

        when(rateLimitService.acquire(anyList()))
                .thenThrow(
                        new RateLimitUnavailableException()
                );

        assertThrows(
                RateLimitUnavailableException.class,

                () -> service.check(
                        USER_PUBLIC_ID,

                        IP_ADDRESS
                )
        );
    }
}