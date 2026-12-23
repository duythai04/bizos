package com.bizos.core.tenant.api.controller;

import com.bizos.core.tenant.api.dto.request.TenantNameRequest;
import com.bizos.core.tenant.api.dto.response.TenantResponse;

import com.bizos.core.tenant.application.service.TenantCreationService;
import com.bizos.core.tenant.application.service.TenantManagementService;

import com.bizos.shared.response.ApiResponse;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tenants")
public class TenantController {

    private final TenantCreationService creationService;

    private final TenantManagementService managementService;

    public TenantController(
            TenantCreationService creationService,
            TenantManagementService managementService
    ) {
        this.creationService = creationService;

        this.managementService = managementService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TenantResponse>> createTenant(
            @Valid @RequestBody TenantNameRequest request
    ) {

        var result = creationService.createTenant(
                request.name()
        );

        var response = new TenantResponse(
                result.publicId(),
                result.name(),
                result.status(),
                result.role()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.created(response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TenantResponse>>> getMyTenants() {

        var tenants = managementService.getMyTenants();

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(tenants));
    }

    @GetMapping("/{publicId}")
    public ResponseEntity<ApiResponse<TenantResponse>> getTenant(
            @PathVariable String publicId
    ) {

        var tenant = managementService.getTenant(publicId);

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(tenant));
    }

    @PutMapping("/{publicId}")
    public ResponseEntity<ApiResponse<TenantResponse>> updateTenant(
            @PathVariable String publicId,

            @Valid @RequestBody TenantNameRequest request
    ) {

        var tenant = managementService.updateTenant(
                publicId,
                request.name()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                "Tenant updated successfully",
                                tenant
                        )
                );
    }
}