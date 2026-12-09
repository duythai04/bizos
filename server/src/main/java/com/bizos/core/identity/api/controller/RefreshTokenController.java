package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.response.RefreshTokenResponse;
import com.bizos.core.identity.application.service.RefreshTokenService;
import com.bizos.core.identity.infrastructure.security.RefreshTokenCookieManager;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class RefreshTokenController {

    private final RefreshTokenService refreshTokenService;
    private final RefreshTokenCookieManager cookieManager;

    public RefreshTokenController(
            RefreshTokenService refreshTokenService,
            RefreshTokenCookieManager cookieManager
    ) {
        this.refreshTokenService = refreshTokenService;
        this.cookieManager = cookieManager;
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(
            @CookieValue(
                    name = "${bizos.security.refresh-token.cookie-name}",
                    required = false
            )
            String refreshToken
    ) {
        var result = refreshTokenService.rotate(refreshToken);

        if (!result.isSuccess()) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .header(
                            HttpHeaders.SET_COOKIE,
                            cookieManager.clear().toString()
                    )
                    .header(
                            HttpHeaders.CACHE_CONTROL,
                            "no-store"
                    )
                    .body(Map.of(
                            "success", false,
                            "code", "INVALID_REFRESH_TOKEN",
                            "message", "Invalid or expired session",
                            "path", "/api/v1/auth/refresh",
                            "errors", List.of(),
                            "timestamp", Instant.now().toString()
                    ));
        }

        var accessToken = result.accessToken();

        var response = new RefreshTokenResponse(
                accessToken.value(),
                accessToken.tokenType(),
                accessToken.expiresIn(),
                accessToken.expiresAt()
        );

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.SET_COOKIE,
                        cookieManager.create(
                                result.refreshToken(),
                                result.refreshTokenExpiresAt()
                        ).toString()
                )
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "no-store"
                )
                .body(Map.of(
                        "success", true,
                        "code", "SUCCESS",
                        "message", "Token refreshed successfully",
                        "data", response,
                        "timestamp", Instant.now().toString()
                ));
    }
}