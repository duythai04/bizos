package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.application.service.CurrentUserService;
import com.bizos.core.identity.infrastructure.security.CurrentUser;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class CurrentUserController {

    private final CurrentUserService currentUserService;
    private final CurrentUser currentUser;

    public CurrentUserController(
            CurrentUserService currentUserService,
            CurrentUser currentUser
    ) {
        this.currentUserService = currentUserService;
        this.currentUser = currentUser;
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser() {

        var user = currentUserService.getCurrentUser(
                currentUser.getPublicId()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(Map.of(
                        "success", true,
                        "code", "CURRENT_USER_FETCHED",
                        "message", "Current user retrieved successfully",
                        "data", user,
                        "timestamp", Instant.now()
                ));
    }
}