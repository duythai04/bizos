package com.bizos.shared.ratelimit.service;

import com.bizos.shared.ratelimit.exception.RateLimitUnavailableException;
import com.bizos.shared.ratelimit.model.RateLimitRequest;
import com.bizos.shared.ratelimit.model.RateLimitResult;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

@Service
public class RedisRateLimitService implements RateLimitService {

    private final StringRedisTemplate redisTemplate;
    private final DefaultRedisScript<Long> rateLimitScript;

    public RedisRateLimitService(
            StringRedisTemplate redisTemplate,
            @Qualifier("rateLimitScript")
            DefaultRedisScript<Long> rateLimitScript
    ) {
        this.redisTemplate = redisTemplate;
        this.rateLimitScript = rateLimitScript;
    }

    @Override
    public RateLimitResult acquire(
            List<RateLimitRequest> requests
    ) {
        if (requests == null || requests.isEmpty()) {
            throw new IllegalArgumentException(
                    "At least one rate limit request is required"
            );
        }

        List<String> keys = new ArrayList<>();
        List<String> arguments = new ArrayList<>();

        for (RateLimitRequest request : requests) {
            keys.add(request.key());

            arguments.add(
                    String.valueOf(request.rule().limit())
            );

            arguments.add(
                    String.valueOf(
                            request.rule().window().toMillis()
                    )
            );
        }

        if (new HashSet<>(keys).size() != keys.size()) {
            throw new IllegalArgumentException(
                    "Duplicate rate limit keys are not allowed"
            );
        }

        try {
            Long result = redisTemplate.execute(
                    rateLimitScript,
                    keys,
                    arguments.toArray()
            );

            if (result == null || result < 0) {
                throw new RateLimitUnavailableException();
            }

            if (result == 0) {
                return RateLimitResult.permit();
            }

            return RateLimitResult.deny(result);

        } catch (DataAccessException exception) {
            throw new RateLimitUnavailableException(exception);
        }
    }
}