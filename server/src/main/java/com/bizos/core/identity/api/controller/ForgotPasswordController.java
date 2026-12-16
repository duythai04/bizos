package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.request.ForgotPasswordRequest;
import com.bizos.core.identity.api.dto.response.ForgotPasswordResponse;
import com.bizos.core.identity.application.service.ForgotPasswordService;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class ForgotPasswordController {

    private final ForgotPasswordService forgotPasswordService;

    public ForgotPasswordController(
            ForgotPasswordService forgotPasswordService
    ) {
        this.forgotPasswordService = forgotPasswordService;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request
    ) {

        forgotPasswordService.forgotPassword(
                request.email()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        Map.of(
                                "success", true,
                                "code", "FORGOT_PASSWORD_ACCEPTED",
                                "message",
                                "If the account is eligible, a password reset email will be sent",
                                "data",
                                ForgotPasswordResponse.success(),
                                "timestamp",
                                Instant.now()
                        )
                );
    }
}