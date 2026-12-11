package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.request.ResendVerificationRequest;
import com.bizos.core.identity.api.dto.response.ResendVerificationResponse;
import com.bizos.core.identity.application.service.ResendVerificationService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class ResendVerificationController {

    private final ResendVerificationService resendService;

    public ResendVerificationController(
            ResendVerificationService resendService
    ) {
        this.resendService = resendService;
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<Map<String, Object>> resendVerification(
            @Valid @RequestBody ResendVerificationRequest request
    ) {

        resendService.resend(request.email());

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(Map.of(
                        "success", true,
                        "code", "SUCCESS",
                        "message",
                        "If the account is eligible, a verification email will be sent",
                        "data",
                        ResendVerificationResponse.success(),
                        "timestamp",
                        Instant.now().toString()
                ));
    }
}