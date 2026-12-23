package com.bizos.core.product.api.controller;

import com.bizos.core.product.api.dto.ProductResponse;
import com.bizos.core.product.application.service.TenantProductService;

import com.bizos.shared.response.ApiResponse;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tenants/{tenantId}/products")
public class TenantProductController {

    private final TenantProductService service;

    public TenantProductController(
            TenantProductService service
    ) {

        this.service = service;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getProducts(@PathVariable String tenantId) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.getProducts(tenantId)
                        )
                );
    }

    @PostMapping("/{productCode}/activate")
    public ResponseEntity<ApiResponse<ProductResponse>>
    activateProduct(
            @PathVariable String tenantId,

            @PathVariable String productCode
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.activateProduct(
                                        tenantId,
                                        productCode
                                )
                        )
                );
    }

    @GetMapping("/{productCode}/access")
    public ResponseEntity<ApiResponse<Void>>
    checkAccess(
            @PathVariable String tenantId,

            @PathVariable String productCode
    ) {

        service.checkAccess(
                tenantId,
                productCode
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.empty());
    }
}