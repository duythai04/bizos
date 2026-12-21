package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.request.ChangePasswordRequest;
import com.bizos.core.identity.api.dto.response.ChangePasswordResponse;

import com.bizos.core.identity.application.service.ChangePasswordService;

import com.bizos.core.identity.domain.exception.ChangePasswordException;

import com.bizos.core.identity.infrastructure.security.CurrentUser;
import com.bizos.core.identity.infrastructure.security.RefreshTokenCookieManager;

import com.bizos.shared.ratelimit.exception.RateLimitExceededException;
import com.bizos.shared.ratelimit.exception.RateLimitUnavailableException;

import com.bizos.shared.ratelimit.support.ClientIpResolver;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;

import org.springframework.mock.web.MockHttpServletRequest;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ChangePasswordControllerTest {

    private static final String USER_PUBLIC_ID =
            "550e8400-e29b-41d4-a716-446655440000";

    private static final String SESSION_PUBLIC_ID =
            "660e8400-e29b-41d4-a716-446655440000";

    private static final String IP_ADDRESS =
            "127.0.0.1";

    private ChangePasswordService service;

    private CurrentUser currentUser;

    private RefreshTokenCookieManager cookieManager;

    private ClientIpResolver clientIpResolver;

    private ChangePasswordController controller;

    private ChangePasswordRequest request;

    private MockHttpServletRequest servletRequest;

    @BeforeEach
    void setUp() {

        service = mock(ChangePasswordService.class);

        currentUser = mock(CurrentUser.class);

        cookieManager = mock(
                RefreshTokenCookieManager.class
        );

        clientIpResolver = mock(ClientIpResolver.class);

        controller = new ChangePasswordController(
                service,

                currentUser,

                cookieManager,

                clientIpResolver
        );

        request = new ChangePasswordRequest(
                "CurrentTestPassword123!",

                "NewTestPassword123!",

                "NewTestPassword123!"
        );

        servletRequest = new MockHttpServletRequest(
                "POST",

                "/api/v1/auth/change-password"
        );

        when(currentUser.getPublicId())
                .thenReturn(USER_PUBLIC_ID);

        when(currentUser.getSessionPublicId())
                .thenReturn(SESSION_PUBLIC_ID);

        when(clientIpResolver.resolve(servletRequest))
                .thenReturn(IP_ADDRESS);

        when(service.changePassword(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                request,

                IP_ADDRESS
        )).thenReturn(
                ChangePasswordResponse.success(2)
        );

        when(cookieManager.clear()).thenReturn(
                ResponseCookie
                        .from("BIZOS_REFRESH_TOKEN", "")
                        .httpOnly(true)
                        .path("/api/v1/auth")
                        .maxAge(Duration.ZERO)
                        .build()
        );
    }

    @Test
    void shouldReturnPasswordChangedResponse() {

        var response = controller.changePassword(
                request,

                servletRequest
        );

        assertEquals(
                HttpStatus.OK,

                response.getStatusCode()
        );

        var body = response.getBody();

        assertNotNull(body);

        assertEquals(
                true,

                body.get("success")
        );

        assertEquals(
                "PASSWORD_CHANGED",

                body.get("code")
        );

        assertEquals(
                ChangePasswordResponse.success(2),

                body.get("data")
        );

        assertNotNull(body.get("timestamp"));

        assertEquals(
                "no-store",

                response.getHeaders().getCacheControl()
        );
    }

    @Test
    void shouldForwardAuthenticatedIdentityAndIpAddress() {

        controller.changePassword(
                request,

                servletRequest
        );

        verify(service).changePassword(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                request,

                IP_ADDRESS
        );
    }

    @Test
    void shouldClearRefreshTokenCookieAfterSuccess() {

        var response = controller.changePassword(
                request,

                servletRequest
        );

        String cookie = response.getHeaders()
                .getFirst(HttpHeaders.SET_COOKIE);

        assertNotNull(cookie);

        assertTrue(
                cookie.contains("BIZOS_REFRESH_TOKEN=")
        );

        assertTrue(
                cookie.contains("Max-Age=0")
        );

        assertTrue(
                cookie.contains("HttpOnly")
        );

        var order = inOrder(
                service,

                cookieManager
        );

        order.verify(service).changePassword(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                request,

                IP_ADDRESS
        );

        order.verify(cookieManager).clear();
    }

    @Test
    void shouldNotClearCookieWhenCurrentPasswordIsIncorrect() {

        when(service.changePassword(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                request,

                IP_ADDRESS
        )).thenThrow(
                ChangePasswordException.invalidCurrentPassword()
        );

        assertThrows(
                ChangePasswordException.class,

                () -> controller.changePassword(
                        request,

                        servletRequest
                )
        );

        verify(cookieManager, never()).clear();
    }

    @Test
    void shouldNotClearCookieWhenRateLimitIsExceeded() {

        when(service.changePassword(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                request,

                IP_ADDRESS
        )).thenThrow(
                new RateLimitExceededException(60)
        );

        assertThrows(
                RateLimitExceededException.class,

                () -> controller.changePassword(
                        request,

                        servletRequest
                )
        );

        verify(cookieManager, never()).clear();
    }

    @Test
    void shouldNotClearCookieWhenRateLimiterIsUnavailable() {

        when(service.changePassword(
                USER_PUBLIC_ID,

                SESSION_PUBLIC_ID,

                request,

                IP_ADDRESS
        )).thenThrow(
                new RateLimitUnavailableException()
        );

        assertThrows(
                RateLimitUnavailableException.class,

                () -> controller.changePassword(
                        request,

                        servletRequest
                )
        );

        verify(cookieManager, never()).clear();
    }
}