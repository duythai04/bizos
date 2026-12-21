package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.request.ChangePasswordRequest;

import com.bizos.core.identity.application.service.ChangePasswordService;

import com.bizos.core.identity.infrastructure.security.CurrentUser;
import com.bizos.core.identity.infrastructure.security.RefreshTokenCookieManager;

import com.bizos.shared.ratelimit.support.ClientIpResolver;

import jakarta.servlet.http.HttpServletRequest;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class ChangePasswordController {

    private final ChangePasswordService changePasswordService;

    private final CurrentUser currentUser;

    private final RefreshTokenCookieManager cookieManager;

    private final ClientIpResolver clientIpResolver;

    public ChangePasswordController(
            ChangePasswordService changePasswordService,

            CurrentUser currentUser,

            RefreshTokenCookieManager cookieManager,

            ClientIpResolver clientIpResolver
    ) {
        this.changePasswordService = changePasswordService;

        this.currentUser = currentUser;

        this.cookieManager = cookieManager;

        this.clientIpResolver = clientIpResolver;
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,

            HttpServletRequest servletRequest
    ) {

        String userPublicId = currentUser.getPublicId();

        String sessionPublicId =
                currentUser.getSessionPublicId();

        String ipAddress =
                clientIpResolver.resolve(servletRequest);

        var result = changePasswordService.changePassword(
                userPublicId,

                sessionPublicId,

                request,

                ipAddress
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(
                        HttpHeaders.SET_COOKIE,

                        cookieManager.clear().toString()
                )
                .body(Map.of(
                        "success", true,

                        "code", "PASSWORD_CHANGED",

                        "message", "Password changed successfully",

                        "data", result,

                        "timestamp", Instant.now()
                ));
    }
}