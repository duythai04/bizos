package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.api.dto.request.UpdateProfileRequest;

import com.bizos.core.identity.application.service.UpdateProfileService;

import com.bizos.core.identity.infrastructure.security.CurrentUser;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UpdateProfileController {

    private final UpdateProfileService updateProfileService;

    private final CurrentUser currentUser;

    public UpdateProfileController(
            UpdateProfileService updateProfileService,
            CurrentUser currentUser
    ) {
        this.updateProfileService = updateProfileService;

        this.currentUser = currentUser;
    }

    @PutMapping("/me/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request
    ) {

        var profile = updateProfileService.updateProfile(
                currentUser.getPublicId(),

                currentUser.getSessionPublicId(),

                request
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(Map.of(
                        "success", true,

                        "code", "PROFILE_UPDATED",

                        "message", "User profile updated successfully",

                        "data", profile,

                        "timestamp", Instant.now()
                ));
    }
}