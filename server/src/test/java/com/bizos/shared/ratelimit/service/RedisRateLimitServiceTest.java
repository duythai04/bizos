package com.bizos.shared.ratelimit.service;

import com.bizos.shared.ratelimit.exception.RateLimitUnavailableException;
import com.bizos.shared.ratelimit.model.RateLimitRequest;
import com.bizos.shared.ratelimit.model.RateLimitResult;
import com.bizos.shared.ratelimit.model.RateLimitRule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.RedisConnectionFailureException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;

import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RedisRateLimitServiceTest {

    private StringRedisTemplate redisTemplate;
    private DefaultRedisScript<Long> script;
    private RedisRateLimitService service;
    private RateLimitRequest request;

    @BeforeEach
    void setUp() {
        redisTemplate = mock(StringRedisTemplate.class);
        script = new DefaultRedisScript<>();

        service = new RedisRateLimitService(
                redisTemplate,
                script
        );

        request = new RateLimitRequest(
                "test:rate-limit",
                new RateLimitRule(
                        5,
                        Duration.ofSeconds(60)
                )
        );
    }

    @Test
    void shouldAllowRequest() {
        when(redisTemplate.execute(
                script,
                List.of(request.key()),
                "5",
                "60000"
        )).thenReturn(0L);

        RateLimitResult result = service.acquire(request);

        assertTrue(result.allowed());
        assertEquals(0, result.retryAfterSeconds());
    }

    @Test
    void shouldRejectRequest() {
        when(redisTemplate.execute(
                script,
                List.of(request.key()),
                "5",
                "60000"
        )).thenReturn(45L);

        RateLimitResult result = service.acquire(request);

        assertFalse(result.allowed());
        assertEquals(45, result.retryAfterSeconds());
    }

    @Test
    void shouldFailWhenRedisUnavailable() {
        when(redisTemplate.execute(
                script,
                List.of(request.key()),
                "5",
                "60000"
        )).thenThrow(
                new RedisConnectionFailureException(
                        "Redis unavailable"
                )
        );

        assertThrows(
                RateLimitUnavailableException.class,
                () -> service.acquire(request)
        );
    }

    @Test
    void shouldRejectNullRedisResult() {
        when(redisTemplate.execute(
                script,
                List.of(request.key()),
                "5",
                "60000"
        )).thenReturn(null);

        assertThrows(
                RateLimitUnavailableException.class,
                () -> service.acquire(request)
        );
    }

    @Test
    void shouldRejectEmptyRequests() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.acquire(List.of())
        );
    }

    @Test
    void shouldRejectDuplicateKeys() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.acquire(
                        List.of(request, request)
                )
        );

        verifyNoInteractions(redisTemplate);
    }

    @Test
    void shouldAcquireMultipleRules() {
        RateLimitRequest secondRequest =
                new RateLimitRequest(
                        "test:rate-limit:second",
                        new RateLimitRule(
                                10,
                                Duration.ofHours(1)
                        )
                );

        when(redisTemplate.execute(
                script,
                List.of(
                        request.key(),
                        secondRequest.key()
                ),
                "5",
                "60000",
                "10",
                "3600000"
        )).thenReturn(0L);

        assertTrue(
                service.acquire(
                        List.of(request, secondRequest)
                ).allowed()
        );
    }
}