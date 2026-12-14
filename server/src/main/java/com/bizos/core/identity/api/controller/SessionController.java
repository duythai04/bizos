package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.response.SessionRevocationResponse;
import com.bizos.core.identity.application.service.SessionQueryService;
import com.bizos.core.identity.application.service.SessionRevocationService;
import com.bizos.core.identity.infrastructure.security.CurrentUser;
import com.bizos.core.identity.infrastructure.security.RefreshTokenCookieManager;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth/sessions")
public class SessionController {

    private final SessionQueryService sessionQueryService;
    private final SessionRevocationService sessionRevocationService;
    private final CurrentUser currentUser;
    private final RefreshTokenCookieManager cookieManager;

    public SessionController(
            SessionQueryService sessionQueryService,
            SessionRevocationService sessionRevocationService,
            CurrentUser currentUser,
            RefreshTokenCookieManager cookieManager
    ) {
        this.sessionQueryService = sessionQueryService;
        this.sessionRevocationService = sessionRevocationService;
        this.currentUser = currentUser;
        this.cookieManager = cookieManager;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getSessions() {

        var sessions = sessionQueryService.getActiveSessions(
                currentUser.getPublicId(),
                currentUser.getSessionPublicId()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(Map.of(
                        "success", true,
                        "code", "SESSIONS_FETCHED",
                        "message", "Active sessions retrieved successfully",
                        "data", sessions,
                        "timestamp", Instant.now()
                ));
    }

    @DeleteMapping("/{publicId}")
    public ResponseEntity<Map<String, Object>> revokeSession(
            @PathVariable UUID publicId
    ) {
        var result = sessionRevocationService.revokeSession(
                currentUser.getPublicId(),
                publicId.toString(),
                currentUser.getSessionPublicId()
        );

        var response = new SessionRevocationResponse(
                result.publicId(),
                result.revoked(),
                result.current()
        );

        var builder = ResponseEntity.ok()
                .cacheControl(CacheControl.noStore());

        if (result.current()) {
            builder.header(
                    HttpHeaders.SET_COOKIE,
                    cookieManager.clear().toString()
            );
        }

        return builder.body(Map.of(
                "success", true,
                "code", "SESSION_REVOCATION_COMPLETED",
                "message", "Session revocation completed",
                "data", response,
                "timestamp", Instant.now()
        ));
    }
}