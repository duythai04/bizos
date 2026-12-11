package com.bizos.shared.ratelimit.service;

import com.bizos.shared.ratelimit.config.RateLimitConfig;
import com.bizos.shared.ratelimit.model.RateLimitRequest;
import com.bizos.shared.ratelimit.model.RateLimitResult;
import com.bizos.shared.ratelimit.model.RateLimitRule;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.data.redis.connection.RedisPassword;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.StringRedisTemplate;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

@EnabledIfEnvironmentVariable(
        named = "BIZOS_REDIS_TEST",
        matches = "true"
)
class RedisRateLimitIntegrationTest {

    private LettuceConnectionFactory connectionFactory;
    private StringRedisTemplate redisTemplate;
    private RedisRateLimitService service;

    private final List<String> keys = new ArrayList<>();

    @BeforeEach
    void setUp() {
        RedisStandaloneConfiguration config =
                new RedisStandaloneConfiguration(
                        "127.0.0.1",
                        6380
                );

        String password = System.getenv(
                "BIZOS_TEST_REDIS_PASSWORD"
        );

        assertNotNull(password);

        config.setPassword(
                RedisPassword.of(password)
        );

        connectionFactory =
                new LettuceConnectionFactory(config);

        connectionFactory.afterPropertiesSet();
        connectionFactory.start();

        redisTemplate =
                new StringRedisTemplate(connectionFactory);

        redisTemplate.afterPropertiesSet();

        service = new RedisRateLimitService(
                redisTemplate,
                new RateLimitConfig().rateLimitScript()
        );
    }

    @AfterEach
    void cleanUp() {
        try {
            if (redisTemplate != null && !keys.isEmpty()) {
                redisTemplate.delete(keys);
            }
        } finally {
            if (connectionFactory != null) {
                connectionFactory.destroy();
            }
        }
    }

    private RateLimitRequest createRequest(
            int limit,
            Duration window
    ) {
        String key = "bizos:test:rate-limit:"
                + UUID.randomUUID();

        keys.add(key);

        return new RateLimitRequest(
                key,
                new RateLimitRule(limit, window)
        );
    }

    @Test
    void shouldEnforceRequestLimit() {
        RateLimitRequest request = createRequest(
                3,
                Duration.ofSeconds(60)
        );

        for (int i = 0; i < 3; i++) {
            assertTrue(service.acquire(request).allowed());
        }

        RateLimitResult result = service.acquire(request);

        assertFalse(result.allowed());
        assertTrue(result.retryAfterSeconds() > 0);
    }

    @Test
    void shouldResetAfterExpiration()
            throws InterruptedException {

        RateLimitRequest request = createRequest(
                1,
                Duration.ofSeconds(1)
        );

        assertTrue(service.acquire(request).allowed());
        assertFalse(service.acquire(request).allowed());

        Thread.sleep(1200);

        assertTrue(service.acquire(request).allowed());
    }

    @Test
    void shouldSetRedisTtl() {
        RateLimitRequest request = createRequest(
                5,
                Duration.ofSeconds(60)
        );

        service.acquire(request);

        Long ttl = redisTemplate.getExpire(
                request.key(),
                TimeUnit.SECONDS
        );

        assertNotNull(ttl);
        assertTrue(ttl > 0);
        assertTrue(ttl <= 60);
    }

    @Test
    void shouldApplyMultipleRulesAtomically() {
        RateLimitRequest first = createRequest(
                1,
                Duration.ofSeconds(60)
        );

        RateLimitRequest second = createRequest(
                5,
                Duration.ofHours(1)
        );

        List<RateLimitRequest> requests =
                List.of(first, second);

        assertTrue(service.acquire(requests).allowed());
        assertFalse(service.acquire(requests).allowed());

        assertEquals(
                "1",
                redisTemplate.opsForValue().get(
                        second.key()
                )
        );
    }

    @Test
    void shouldHandleConcurrentRequests()
            throws Exception {

        int totalRequests = 100;
        int allowedRequests = 10;

        RateLimitRequest request = createRequest(
                allowedRequests,
                Duration.ofMinutes(1)
        );

        ExecutorService executor =
                Executors.newFixedThreadPool(20);

        CountDownLatch startSignal =
                new CountDownLatch(1);

        List<Future<Boolean>> futures =
                new ArrayList<>();

        try {
            for (int i = 0; i < totalRequests; i++) {
                futures.add(
                        executor.submit(() -> {
                            startSignal.await();

                            return service.acquire(request)
                                    .allowed();
                        })
                );
            }

            startSignal.countDown();

            int allowed = 0;
            int rejected = 0;

            for (Future<Boolean> future : futures) {
                if (future.get(10, TimeUnit.SECONDS)) {
                    allowed++;
                } else {
                    rejected++;
                }
            }

            assertEquals(10, allowed);
            assertEquals(90, rejected);

            assertEquals(
                    "10",
                    redisTemplate.opsForValue().get(
                            request.key()
                    )
            );

            System.out.println(
                    "Concurrent requests: " + totalRequests
            );

            System.out.println(
                    "Allowed: " + allowed
            );

            System.out.println(
                    "Rejected: " + rejected
            );

        } finally {
            executor.shutdownNow();
        }
    }
}