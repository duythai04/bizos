package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.application.service.LogoutService;
import com.bizos.core.identity.infrastructure.security.CurrentUser;
import com.bizos.core.identity.infrastructure.security.RefreshTokenCookieManager;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class LogoutController {

    private final LogoutService logoutService;
    private final CurrentUser currentUser;
    private final RefreshTokenCookieManager cookieManager;

    public LogoutController(
            LogoutService logoutService,
            CurrentUser currentUser,
            RefreshTokenCookieManager cookieManager
    ) {
        this.logoutService = logoutService;
        this.currentUser = currentUser;
        this.cookieManager = cookieManager;
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout() {

        var result = logoutService.logout(
                currentUser.getPublicId(),
                currentUser.getSessionPublicId()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(
                        HttpHeaders.SET_COOKIE,
                        cookieManager.clear().toString()
                )
                .body(Map.of(
                        "success", true,
                        "code", "LOGOUT_SUCCESS",
                        "message", "Logged out successfully",
                        "data", result,
                        "timestamp", Instant.now()
                ));
    }

    @PostMapping("/logout-all")
    public ResponseEntity<Map<String, Object>> logoutAll() {

        var result = logoutService.logoutAll(
                currentUser.getPublicId()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(
                        HttpHeaders.SET_COOKIE,
                        cookieManager.clear().toString()
                )
                .body(Map.of(
                        "success", true,
                        "code", "LOGOUT_ALL_SUCCESS",
                        "message", "Logged out from all devices",
                        "data", result,
                        "timestamp", Instant.now()
                ));
    }
}