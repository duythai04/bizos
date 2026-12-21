package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.core.identity.infrastructure.config.ChangePasswordRateLimitProperties;

import com.bizos.shared.ratelimit.exception.RateLimitExceededException;
import com.bizos.shared.ratelimit.exception.RateLimitUnavailableException;

import com.bizos.shared.ratelimit.model.RateLimitRequest;

import com.bizos.shared.ratelimit.service.RateLimitService;

import com.bizos.shared.ratelimit.support.RateLimitKeyGenerator;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChangePasswordRateLimitService {

    private final RateLimitService rateLimitService;

    private final RateLimitKeyGenerator keyGenerator;

    private final ChangePasswordRateLimitProperties properties;

    public ChangePasswordRateLimitService(
            RateLimitService rateLimitService,

            RateLimitKeyGenerator keyGenerator,

            ChangePasswordRateLimitProperties properties
    ) {
        this.rateLimitService = rateLimitService;

        this.keyGenerator = keyGenerator;

        this.properties = properties;
    }

    public void check(
            String userPublicId,

            String ipAddress
    ) {

        if (userPublicId == null
                || userPublicId.isBlank()) {

            throw SessionException.invalidSession();
        }

        if (ipAddress == null
                || ipAddress.isBlank()) {

            throw new RateLimitUnavailableException();
        }

        String accountKey = keyGenerator.generate(
                "identity:change-password:account",

                userPublicId
        );

        String ipKey = keyGenerator.generate(
                "identity:change-password:ip",

                ipAddress
        );

        var result = rateLimitService.acquire(
                List.of(
                        new RateLimitRequest(
                                accountKey,

                                properties.account()
                        ),

                        new RateLimitRequest(
                                ipKey,

                                properties.ip()
                        )
                )
        );

        if (!result.allowed()) {

            throw new RateLimitExceededException(
                    result.retryAfterSeconds()
            );
        }
    }
}