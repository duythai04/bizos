package com.bizos.core.branch.api.controller;

import com.bizos.core.branch.api.dto.BranchDtos.BranchRequest;
import com.bizos.core.branch.api.dto.BranchDtos.BranchResponse;
import com.bizos.core.branch.api.dto.BranchDtos.StatusRequest;

import com.bizos.core.branch.application.service.BranchService;

import com.bizos.shared.response.ApiResponse;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tenants/{tenantId}/branches")
public class BranchController {

    private final BranchService service;

    public BranchController(BranchService service) {

        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BranchResponse>>
    createBranch(
            @PathVariable String tenantId,

            @Valid @RequestBody BranchRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.created(
                                service.createBranch(
                                        tenantId,
                                        request
                                )
                        )
                );
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<BranchResponse>>>
    getBranches(@PathVariable String tenantId) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.getBranches(tenantId)
                        )
                );
    }

    @GetMapping("/{branchId}")
    public ResponseEntity<ApiResponse<BranchResponse>>
    getBranch(
            @PathVariable String tenantId,
            @PathVariable String branchId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.getBranch(
                                        tenantId,
                                        branchId
                                )
                        )
                );
    }

    @PutMapping("/{branchId}")
    public ResponseEntity<ApiResponse<BranchResponse>>
    updateBranch(
            @PathVariable String tenantId,

            @PathVariable String branchId,

            @Valid @RequestBody BranchRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.updateBranch(
                                        tenantId,
                                        branchId,
                                        request
                                )
                        )
                );
    }

    @PutMapping("/{branchId}/status")
    public ResponseEntity<ApiResponse<BranchResponse>>
    updateStatus(
            @PathVariable String tenantId,

            @PathVariable String branchId,

            @Valid @RequestBody StatusRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.updateStatus(
                                        tenantId,
                                        branchId,
                                        request.status()
                                )
                        )
                );
    }
}