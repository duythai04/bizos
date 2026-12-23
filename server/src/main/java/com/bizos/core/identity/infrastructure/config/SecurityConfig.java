package com.bizos.core.identity.infrastructure.config;

import com.bizos.core.identity.infrastructure.security.RestAccessDeniedHandler;
import com.bizos.core.identity.infrastructure.security.RestAuthenticationEntryPoint;

import jakarta.servlet.DispatcherType;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.ObjectPostProcessor;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final RestAuthenticationEntryPoint authenticationEntryPoint;

    private final RestAccessDeniedHandler accessDeniedHandler;

    private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(
            RestAuthenticationEntryPoint authenticationEntryPoint,
            RestAccessDeniedHandler accessDeniedHandler,
            CorsConfigurationSource corsConfigurationSource
    ) {
        this.authenticationEntryPoint = authenticationEntryPoint;

        this.accessDeniedHandler = accessDeniedHandler;

        this.corsConfigurationSource = corsConfigurationSource;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,

            @Value("${bizos.security.cookie.secure:false}")
            boolean secureCookie
    ) throws Exception {

        CookieCsrfTokenRepository csrfRepository =
                CookieCsrfTokenRepository.withHttpOnlyFalse();

        csrfRepository.setCookieCustomizer(cookie ->
                cookie.path("/")
                        .secure(secureCookie)
                        .sameSite("Lax")
        );

        CsrfTokenRequestAttributeHandler csrfHandler =
                new CsrfTokenRequestAttributeHandler();

        http
                .cors(cors -> cors
                        .configurationSource(corsConfigurationSource)
                )

                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfRepository)
                        .csrfTokenRequestHandler(csrfHandler)
                        .withObjectPostProcessor(
                                new ObjectPostProcessor<CsrfFilter>() {

                                    @Override
                                    public <O extends CsrfFilter> O postProcess(
                                            O filter
                                    ) {

                                        filter.setRequireCsrfProtectionMatcher(
                                                CsrfFilter.DEFAULT_CSRF_MATCHER
                                        );

                                        return filter;
                                    }
                                }
                        )
                )

                .sessionManagement(session -> session
                        .sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .requestCache(AbstractHttpConfigurer::disable)

                .formLogin(AbstractHttpConfigurer::disable)

                .httpBasic(AbstractHttpConfigurer::disable)

                .logout(AbstractHttpConfigurer::disable)

                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler)
                )

                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> {})
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler)
                )

                .authorizeHttpRequests(auth -> auth

                        .dispatcherTypeMatchers(
                                DispatcherType.ERROR
                        ).permitAll()

                        // public endpoints
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/health",
                                "/actuator/health",
                                "/api/v1/auth/csrf"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/auth/register",
                                "/api/v1/auth/login",
                                "/api/v1/auth/refresh",
                                "/api/v1/auth/verify-email",
                                "/api/v1/auth/resend-verification",
                                "/api/v1/auth/forgot-password",
                                "/api/v1/auth/reset-password"
                        ).permitAll()

                        // restricted endpoints
                        .requestMatchers(
                                "/actuator/**",
                                "/api/v1/admin/**"
                        ).denyAll()

                        // account endpoints
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/users/me",
                                "/api/v1/auth/sessions"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/v1/users/me/profile"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/auth/logout",
                                "/api/v1/auth/logout-all",
                                "/api/v1/auth/change-password"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/v1/auth/sessions/*"
                        ).authenticated()

                        // tenant endpoints
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/tenants",
                                "/api/v1/tenants/*"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/tenants"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/v1/tenants/*"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/tenants/*/members",
                                "/api/v1/tenant-invitations"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/tenants/*/members/invitations",
                                "/api/v1/tenant-invitations/*/accept",
                                "/api/v1/tenant-invitations/*/decline"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/v1/tenants/*/members/*/role"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/v1/tenants/*/members/*"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/tenants/*/branches",
                                "/api/v1/tenants/*/branches/*",
                                "/api/v1/tenants/*/products",
                                "/api/v1/tenants/*/products/*/access"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/tenants/*/branches",
                                "/api/v1/tenants/*/products/*/activate"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/v1/tenants/*/branches/*",
                                "/api/v1/tenants/*/branches/*/status"
                        ).authenticated()

                        .anyRequest().denyAll()
                );

        return http.build();
    }
}