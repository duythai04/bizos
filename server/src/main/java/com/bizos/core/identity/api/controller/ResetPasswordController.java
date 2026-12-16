package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.request.ResetPasswordRequest;
import com.bizos.core.identity.api.dto.response.ResetPasswordResponse;
import com.bizos.core.identity.application.service.ResetPasswordService;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class ResetPasswordController {

    private final ResetPasswordService resetPasswordService;

    public ResetPasswordController(
            ResetPasswordService resetPasswordService
    ) {
        this.resetPasswordService = resetPasswordService;
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request
    ) {

        ResetPasswordResponse result =
                resetPasswordService.resetPassword(request);

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        Map.of(
                                "success", true,
                                "code", "PASSWORD_RESET_SUCCESS",
                                "message",
                                "Password reset successfully",
                                "data", result,
                                "timestamp", Instant.now()
                        )
                );
    }
}