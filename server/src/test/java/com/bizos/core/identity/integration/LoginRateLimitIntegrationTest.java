package com.bizos.core.identity.integration;

import com.bizos.core.identity.application.service.IdentityRateLimitService;
import com.bizos.shared.ratelimit.config.RateLimitConfig;
import com.bizos.shared.ratelimit.config.RateLimitProperties;
import com.bizos.shared.ratelimit.exception.RateLimitExceededException;
import com.bizos.shared.ratelimit.model.RateLimitRequest;
import com.bizos.shared.ratelimit.model.RateLimitResult;
import com.bizos.shared.ratelimit.model.RateLimitRule;
import com.bizos.shared.ratelimit.service.RedisRateLimitService;
import com.bizos.shared.ratelimit.support.RateLimitKeyGenerator;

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
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

@EnabledIfEnvironmentVariable(
        named = "BIZOS_REDIS_TEST",
        matches = "true"
)
class LoginRateLimitIntegrationTest {

    private static final String IP = "192.0.2.10";
    private static final String EMAIL = "owner@example.com";

    private LettuceConnectionFactory connectionFactory;
    private StringRedisTemplate redisTemplate;

    private RedisRateLimitService redisService;
    private IdentityRateLimitService identityService;
    private RateLimitKeyGenerator keyGenerator;
    private RateLimitProperties properties;

    private String keyPrefix;

    private final Set<String> keys =
            ConcurrentHashMap.newKeySet();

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
        assertFalse(password.isBlank());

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

        redisService = new RedisRateLimitService(
                redisTemplate,
                new RateLimitConfig().rateLimitScript()
        );

        keyPrefix = "bizos:test:login:"
                + UUID.randomUUID();

        configureRules(
                new RateLimitRule(
                        30,
                        Duration.ofMinutes(5)
                ),
                new RateLimitRule(
                        10,
                        Duration.ofMinutes(15)
                ),
                new RateLimitRule(
                        5,
                        Duration.ofMinutes(5)
                )
        );
    }

  private void configureRules(
        RateLimitRule loginIp,
        RateLimitRule loginEmail,
        RateLimitRule loginIpEmail
) {
    properties = new RateLimitProperties(
            keyPrefix,
            "a".repeat(64),
            new RateLimitRule(
                    5,
                    Duration.ofMinutes(15)
            ),
            new RateLimitRule(
                    20,
                    Duration.ofHours(1)
            ),
            new RateLimitRule(
                    5,
                    Duration.ofHours(1)
            ),
            new RateLimitRule(
                    1,
                    Duration.ofMinutes(1)
            ),
            new RateLimitRule(
                    10,
                    Duration.ofMinutes(5)
            ),
            loginIp,
            loginEmail,
            loginIpEmail,
            new RateLimitRule(
                    10,
                    Duration.ofMinutes(15)
            ),
            new RateLimitRule(
                    5,
                    Duration.ofHours(1)
            ),
            new RateLimitRule(
                    1,
                    Duration.ofSeconds(60)
            ),
            new RateLimitRule(
                    10,
                    Duration.ofMinutes(5)
            )
    );

    keyGenerator =
            new RateLimitKeyGenerator(properties);

    identityService = new IdentityRateLimitService(
            redisService,
            keyGenerator,
            properties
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

    private String trackKey(
            String scope,
            String identifier
    ) {
        String key = keyGenerator.generate(
                scope,
                identifier
        );

        keys.add(key);

        return key;
    }

    private String ipKey(String ip) {
        return trackKey(
                "identity:login:ip",
                ip
        );
    }

    private String emailKey(String email) {
        return trackKey(
                "identity:login:email",
                email
        );
    }

    private String ipEmailKey(
            String ip,
            String email
    ) {
        return trackKey(
                "identity:login:ip-email",
                ip + "\u0000" + email
        );
    }

    private void checkIp(String ip) {
        ipKey(ip);
        identityService.checkLoginIp(ip);
    }

    private void checkIdentity(
            String ip,
            String email
    ) {
        String normalizedEmail = email.strip()
                .toLowerCase(java.util.Locale.ROOT);

        emailKey(normalizedEmail);
        ipEmailKey(ip, normalizedEmail);

        identityService.checkLoginIdentity(
                ip,
                email
        );
    }

    private long counter(String key) {
        String value = redisTemplate
                .opsForValue()
                .get(key);

        return value == null
                ? 0
                : Long.parseLong(value);
    }

    @Test
    void shouldAllowThirtyRequestsFromSameIp() {
        for (int i = 0; i < 30; i++) {
            assertDoesNotThrow(
                    () -> checkIp(IP)
            );
        }

        assertEquals(
                30,
                counter(ipKey(IP))
        );
    }

    @Test
    void shouldRejectThirtyFirstRequestFromSameIp() {
        for (int i = 0; i < 30; i++) {
            checkIp(IP);
        }

        assertThrows(
                RateLimitExceededException.class,
                () -> checkIp(IP)
        );

        assertEquals(
                30,
                counter(ipKey(IP))
        );
    }

    @Test
    void shouldAllowTenRequestsForSameEmail() {
        for (int i = 1; i <= 10; i++) {
            checkIdentity(
                    "192.0.2." + i,
                    EMAIL
            );
        }

        assertEquals(
                10,
                counter(emailKey(EMAIL))
        );
    }

    @Test
    void shouldRejectEleventhRequestForSameEmail() {
        for (int i = 1; i <= 10; i++) {
            checkIdentity(
                    "192.0.2." + i,
                    EMAIL
            );
        }

        assertThrows(
                RateLimitExceededException.class,
                () -> checkIdentity(
                        "192.0.2.11",
                        EMAIL
                )
        );

        assertEquals(
                10,
                counter(emailKey(EMAIL))
        );
    }

    @Test
    void shouldAllowFiveRequestsForSameIpAndEmail() {
        for (int i = 0; i < 5; i++) {
            assertDoesNotThrow(
                    () -> checkIdentity(IP, EMAIL)
            );
        }

        assertEquals(
                5,
                counter(ipEmailKey(IP, EMAIL))
        );
    }

    @Test
    void shouldRejectSixthRequestForSameIpAndEmail() {
        for (int i = 0; i < 5; i++) {
            checkIdentity(IP, EMAIL);
        }

        assertThrows(
                RateLimitExceededException.class,
                () -> checkIdentity(IP, EMAIL)
        );

        assertEquals(
                5,
                counter(ipEmailKey(IP, EMAIL))
        );
    }

    @Test
    void shouldIsolateDifferentEmails() {
        for (int i = 0; i < 5; i++) {
            checkIdentity(IP, EMAIL);
        }

        String anotherEmail =
                "another@example.com";

        assertDoesNotThrow(
                () -> checkIdentity(
                        IP,
                        anotherEmail
                )
        );

        assertEquals(
                5,
                counter(emailKey(EMAIL))
        );

        assertEquals(
                1,
                counter(emailKey(anotherEmail))
        );
    }

    @Test
    void shouldIsolateDifferentIps() {
        for (int i = 0; i < 30; i++) {
            checkIp(IP);
        }

        String anotherIp = "192.0.2.20";

        assertDoesNotThrow(
                () -> checkIp(anotherIp)
        );

        assertEquals(
                30,
                counter(ipKey(IP))
        );

        assertEquals(
                1,
                counter(ipKey(anotherIp))
        );
    }

    @Test
    void shouldNormalizeEmailBeforeRateLimiting() {
        checkIdentity(
                IP,
                "OWNER@EXAMPLE.COM"
        );

        checkIdentity(
                IP,
                "  owner@example.com  "
        );

        checkIdentity(IP, EMAIL);

        assertEquals(
                3,
                counter(emailKey(EMAIL))
        );

        assertEquals(
                3,
                counter(ipEmailKey(IP, EMAIL))
        );
    }

    @Test
    void shouldSetCorrectTtlForLoginKeys() {
        checkIp(IP);
        checkIdentity(IP, EMAIL);

        assertTtl(ipKey(IP), 300);
        assertTtl(emailKey(EMAIL), 900);
        assertTtl(ipEmailKey(IP, EMAIL), 300);
    }

    private void assertTtl(
            String key,
            long maximumSeconds
    ) {
        Long ttl = redisTemplate.getExpire(
                key,
                TimeUnit.SECONDS
        );

        assertNotNull(ttl);
        assertTrue(ttl > 0);
        assertTrue(ttl <= maximumSeconds);
    }

    @Test
    void shouldAllowLoginAfterWindowExpires()
            throws InterruptedException {

        configureRules(
                new RateLimitRule(
                        1,
                        Duration.ofSeconds(1)
                ),
                properties.loginEmail(),
                properties.loginIpEmail()
        );

        checkIp(IP);

        assertThrows(
                RateLimitExceededException.class,
                () -> checkIp(IP)
        );

        String key = ipKey(IP);

        long deadline = System.nanoTime()
                + TimeUnit.SECONDS.toNanos(5);

        while (Boolean.TRUE.equals(
                redisTemplate.hasKey(key)
        ) && System.nanoTime() < deadline) {
            Thread.sleep(50);
        }

        assertFalse(
                Boolean.TRUE.equals(
                        redisTemplate.hasKey(key)
                )
        );

        assertDoesNotThrow(
                () -> checkIp(IP)
        );

        assertEquals(1, counter(key));
    }

    @Test
    void shouldProtectAgainstConcurrentLoginAttempts()
            throws Exception {

        int totalRequests = 100;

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

                            try {
                                checkIdentity(IP, EMAIL);
                                return true;
                            } catch (
                                    RateLimitExceededException exception
                            ) {
                                return false;
                            }
                        })
                );
            }

            startSignal.countDown();

            int allowed = 0;
            int rejected = 0;

            for (Future<Boolean> future : futures) {
                if (future.get(15, TimeUnit.SECONDS)) {
                    allowed++;
                } else {
                    rejected++;
                }
            }

            assertEquals(5, allowed);
            assertEquals(95, rejected);

            assertEquals(
                    5,
                    counter(emailKey(EMAIL))
            );

            assertEquals(
                    5,
                    counter(ipEmailKey(IP, EMAIL))
            );

            System.out.println(
                    "Concurrent login requests: "
                            + totalRequests
            );

            System.out.println(
                    "Allowed: " + allowed
            );

            System.out.println(
                    "Rejected: " + rejected
            );

        } finally {
            executor.shutdownNow();

            assertTrue(
                    executor.awaitTermination(
                            10,
                            TimeUnit.SECONDS
                    )
            );
        }
    }

    @Test
    void shouldApplyLoginRulesAtomically() {
        for (int i = 0; i < 5; i++) {
            checkIdentity(IP, EMAIL);
        }

        assertThrows(
                RateLimitExceededException.class,
                () -> checkIdentity(IP, EMAIL)
        );

        assertEquals(
                5,
                counter(emailKey(EMAIL))
        );

        assertEquals(
                5,
                counter(ipEmailKey(IP, EMAIL))
        );

        checkIdentity(
                "192.0.2.20",
                EMAIL
        );

        assertEquals(
                6,
                counter(emailKey(EMAIL))
        );
    }

    @Test
    void shouldReturnValidRetryAfter() {
        String key = ipKey(IP);

        RateLimitRequest request =
                new RateLimitRequest(
                        key,
                        properties.loginIp()
                );

        for (int i = 0; i < 30; i++) {
            assertTrue(
                    redisService.acquire(request)
                            .allowed()
            );
        }

        RateLimitResult result =
                redisService.acquire(request);

        assertFalse(result.allowed());

        assertTrue(
                result.retryAfterSeconds() > 0
        );

        assertTrue(
                result.retryAfterSeconds() <= 300
        );
    }

    @Test
    void shouldProtectSensitiveIdentifiersInRedisKeys() {
        checkIp(IP);
        checkIdentity(IP, EMAIL);

        String ipKey = ipKey(IP);
        String emailKey = emailKey(EMAIL);
        String combinedKey = ipEmailKey(IP, EMAIL);

        for (String key : List.of(
                ipKey,
                emailKey,
                combinedKey
        )) {
            assertTrue(
                    key.startsWith(keyPrefix + ":")
            );

            assertFalse(key.contains(IP));
            assertFalse(key.contains(EMAIL));

            String hash = key.substring(
                    key.lastIndexOf(':') + 1
            );

            assertTrue(
                    hash.matches("[a-fA-F0-9]{64}")
            );

            assertTrue(
                    Boolean.TRUE.equals(
                            redisTemplate.hasKey(key)
                    )
            );
        }

        assertNotEquals(ipKey, emailKey);
        assertNotEquals(emailKey, combinedKey);
        assertNotEquals(ipKey, combinedKey);
    }
}