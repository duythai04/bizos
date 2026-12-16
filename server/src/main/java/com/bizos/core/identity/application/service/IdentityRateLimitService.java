package com.bizos.core.identity.application.service;

import com.bizos.shared.ratelimit.config.RateLimitProperties;
import com.bizos.shared.ratelimit.exception.RateLimitExceededException;
import com.bizos.shared.ratelimit.model.RateLimitRequest;
import com.bizos.shared.ratelimit.model.RateLimitResult;
import com.bizos.shared.ratelimit.service.RateLimitService;
import com.bizos.shared.ratelimit.support.RateLimitKeyGenerator;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
public class IdentityRateLimitService {

    private final RateLimitService rateLimitService;
    private final RateLimitKeyGenerator keyGenerator;
    private final RateLimitProperties properties;

    public IdentityRateLimitService(
            RateLimitService rateLimitService,
            RateLimitKeyGenerator keyGenerator,
            RateLimitProperties properties
    ) {
        this.rateLimitService = rateLimitService;
        this.keyGenerator = keyGenerator;
        this.properties = properties;
    }

    public void checkRegistration(String ipAddress) {

        String key = keyGenerator.generate(
                "identity:register:ip",
                ipAddress
        );

        RateLimitResult result = rateLimitService.acquire(
                new RateLimitRequest(
                        key,
                        properties.registrationIp()
                )
        );

        requireAllowed(result);
    }

    public void checkVerification(String ipAddress) {

        String key = keyGenerator.generate(
                "identity:verify:ip",
                ipAddress
        );

        RateLimitResult result = rateLimitService.acquire(
                new RateLimitRequest(
                        key,
                        properties.verificationIp()
                )
        );

        requireAllowed(result);
    }

    public void checkResendIp(String ipAddress) {

        String key = keyGenerator.generate(
                "identity:resend:ip",
                ipAddress
        );

        RateLimitResult result = rateLimitService.acquire(
                new RateLimitRequest(
                        key,
                        properties.resendIp()
                )
        );

        requireAllowed(result);
    }

    public boolean allowResendEmail(String email) {

        String normalizedEmail = email.strip()
                .toLowerCase(Locale.ROOT);

        String cooldownKey = keyGenerator.generate(
                "identity:resend:cooldown",
                normalizedEmail
        );

        String emailKey = keyGenerator.generate(
                "identity:resend:email",
                normalizedEmail
        );

        RateLimitResult result = rateLimitService.acquire(
                List.of(
                        new RateLimitRequest(
                                cooldownKey,
                                properties.resendCooldown()
                        ),
                        new RateLimitRequest(
                                emailKey,
                                properties.resendEmail()
                        )
                )
        );

        return result.allowed();
    }

    public void checkLoginIp(String ipAddress) {

        String key = keyGenerator.generate(
                "identity:login:ip",
                ipAddress
        );

        RateLimitResult result = rateLimitService.acquire(
                new RateLimitRequest(
                        key,
                        properties.loginIp()
                )
        );

        requireAllowed(result);
    }

    public void checkLoginIdentity(
            String ipAddress,
            String email
    ) {

        String normalizedEmail = email.strip()
                .toLowerCase(Locale.ROOT);

        String emailKey = keyGenerator.generate(
                "identity:login:email",
                normalizedEmail
        );

        String ipEmailKey = keyGenerator.generate(
                "identity:login:ip-email",
                ipAddress + "\u0000" + normalizedEmail
        );

        RateLimitResult result = rateLimitService.acquire(
                List.of(
                        new RateLimitRequest(
                                emailKey,
                                properties.loginEmail()
                        ),
                        new RateLimitRequest(
                                ipEmailKey,
                                properties.loginIpEmail()
                        )
                )
        );

        requireAllowed(result);
    }

    public void checkForgotPasswordIp(String ipAddress) {

        String key = keyGenerator.generate(
                "identity:forgot-password:ip",
                ipAddress
        );

        RateLimitResult result = rateLimitService.acquire(
                new RateLimitRequest(
                        key,
                        properties.forgotPasswordIp()
                )
        );

        requireAllowed(result);
    }

    public boolean allowForgotPasswordEmail(String email) {

        String normalizedEmail = email.strip()
                .toLowerCase(Locale.ROOT);

        String emailKey = keyGenerator.generate(
                "identity:forgot-password:email",
                normalizedEmail
        );

        String cooldownKey = keyGenerator.generate(
                "identity:forgot-password:cooldown",
                normalizedEmail
        );

        RateLimitResult result = rateLimitService.acquire(
                List.of(
                        new RateLimitRequest(
                                emailKey,
                                properties.forgotPasswordEmail()
                        ),
                        new RateLimitRequest(
                                cooldownKey,
                                properties.forgotPasswordCooldown()
                        )
                )
        );

        return result.allowed();
    }

    public void checkResetPasswordIp(String ipAddress) {

        String key = keyGenerator.generate(
                "identity:reset-password:ip",
                ipAddress
        );

        RateLimitResult result = rateLimitService.acquire(
                new RateLimitRequest(
                        key,
                        properties.resetPasswordIp()
                )
        );

        requireAllowed(result);
    }

    private void requireAllowed(RateLimitResult result) {

        if (!result.allowed()) {
            throw new RateLimitExceededException(
                    result.retryAfterSeconds()
            );
        }
    }
}