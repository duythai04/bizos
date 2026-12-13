package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.request.LoginRequest;
import com.bizos.core.identity.application.model.LoginResult;
import com.bizos.core.identity.application.model.SessionClientContext;
import com.bizos.core.identity.application.service.LoginService;
import com.bizos.core.identity.infrastructure.security.RefreshTokenCookieManager;
import com.bizos.core.identity.infrastructure.web.SessionClientContextResolver;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class LoginController {

    private final LoginService loginService;
    private final SessionClientContextResolver clientContextResolver;
    private final RefreshTokenCookieManager cookieManager;

    public LoginController(
            LoginService loginService,
            SessionClientContextResolver clientContextResolver,
            RefreshTokenCookieManager cookieManager
    ) {
        this.loginService = loginService;
        this.clientContextResolver = clientContextResolver;
        this.cookieManager = cookieManager;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        SessionClientContext clientContext =
                clientContextResolver.resolve(httpRequest);

        LoginResult result = loginService.login(
                request,
                clientContext
        );

        ResponseCookie refreshCookie =
        cookieManager.create(
                result.refreshToken().rawToken(),
                result.refreshToken().expiresAt()
        );

        Map<String, Object> body = new LinkedHashMap<>();

        body.put("success", true);
        body.put("code", "LOGIN_SUCCESS");
        body.put("message", "Login successful");
        body.put("data", result.response());
        body.put("timestamp", Instant.now());

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(
                        HttpHeaders.SET_COOKIE,
                        refreshCookie.toString()
                )
                .body(body);
    }
}