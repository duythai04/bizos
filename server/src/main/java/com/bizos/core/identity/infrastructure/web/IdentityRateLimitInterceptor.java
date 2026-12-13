package com.bizos.core.identity.infrastructure.web;

import com.bizos.core.identity.application.service.IdentityRateLimitService;
import com.bizos.shared.ratelimit.support.ClientIpResolver;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

@Component
public class IdentityRateLimitInterceptor
        implements HandlerInterceptor {

    private final IdentityRateLimitService rateLimitService;
    private final ClientIpResolver clientIpResolver;

    public IdentityRateLimitInterceptor(
            IdentityRateLimitService rateLimitService,
            ClientIpResolver clientIpResolver
    ) {
        this.rateLimitService = rateLimitService;
        this.clientIpResolver = clientIpResolver;
    }

    @Override
    public boolean preHandle(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler
    ) {
        if (!"POST".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String ipAddress = clientIpResolver.resolve(request);

        Object pattern = request.getAttribute(
                HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE
        );

        String path = pattern == null
                ? request.getServletPath()
                : pattern.toString();

        switch (path) {
            case "/api/v1/auth/register" ->
                    rateLimitService.checkRegistration(ipAddress);

            case "/api/v1/auth/verify-email" ->
                    rateLimitService.checkVerification(ipAddress);

            case "/api/v1/auth/resend-verification" ->
                    rateLimitService.checkResendIp(ipAddress);

            case "/api/v1/auth/login" ->
                    rateLimitService.checkLoginIp(ipAddress);

            default -> {
            }
        }

        return true;
    }
}