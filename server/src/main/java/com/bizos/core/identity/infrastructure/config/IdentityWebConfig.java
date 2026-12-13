package com.bizos.core.identity.infrastructure.config;

import com.bizos.core.identity.infrastructure.web.IdentityRateLimitInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class IdentityWebConfig implements WebMvcConfigurer {

    private final IdentityRateLimitInterceptor interceptor;

    public IdentityWebConfig(
            IdentityRateLimitInterceptor interceptor
    ) {
        this.interceptor = interceptor;
    }

    @Override
    public void addInterceptors(
            InterceptorRegistry registry
    ) {
        registry.addInterceptor(interceptor)
                .addPathPatterns(
                        "/api/v1/auth/register",
                        "/api/v1/auth/verify-email",
                        "/api/v1/auth/resend-verification",
                        "/api/v1/auth/login"
                );
    }
}