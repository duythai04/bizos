package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.request.VerifyEmailRequest;
import com.bizos.core.identity.api.dto.response.VerifyEmailResponse;
import com.bizos.core.identity.application.service.EmailVerificationService;
import com.bizos.core.identity.domain.exception.EmailVerificationException;
import com.bizos.core.identity.infrastructure.token.EmailVerificationResult;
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
public class EmailVerificationController {

    private final EmailVerificationService emailVerificationService;

    public EmailVerificationController(
            EmailVerificationService emailVerificationService
    ) {
        this.emailVerificationService = emailVerificationService;
    }

    @PostMapping("/verify-email")
    public ResponseEntity<Map<String, Object>> verifyEmail(
            @Valid @RequestBody VerifyEmailRequest request
    ) {
        EmailVerificationResult result =
                emailVerificationService.verifyToken(request.token());

        if (result != EmailVerificationResult.SUCCESS) {
            throw new EmailVerificationException(result);
        }

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(Map.of(
                        "success", true,
                        "code", "SUCCESS",
                        "message", "Email verified successfully",
                        "data", VerifyEmailResponse.success(),
                        "timestamp", Instant.now().toString()
                ));
    }
}