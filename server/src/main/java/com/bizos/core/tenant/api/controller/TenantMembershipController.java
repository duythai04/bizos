package com.bizos.core.tenant.api.controller;

import com.bizos.core.tenant.api.dto.request.InviteMemberRequest;
import com.bizos.core.tenant.api.dto.request.UpdateMemberRoleRequest;

import com.bizos.core.tenant.api.dto.response.TenantMemberResponse;
import com.bizos.core.tenant.api.dto.response.TenantInvitationResponse;
import com.bizos.core.tenant.api.dto.response.TenantResponse;

import com.bizos.core.tenant.application.service.TenantMembershipService;

import com.bizos.shared.response.ApiResponse;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class TenantMembershipController {

    private final TenantMembershipService service;

    public TenantMembershipController(
            TenantMembershipService service
    ) {

        this.service = service;
    }

    @GetMapping("/tenants/{tenantId}/members")
    public ResponseEntity<ApiResponse<List<TenantMemberResponse>>>
    getMembers(@PathVariable String tenantId) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.getMembers(tenantId)
                        )
                );
    }

    @PostMapping("/tenants/{tenantId}/members/invitations")
    public ResponseEntity<ApiResponse<TenantMemberResponse>>
    inviteMember(
            @PathVariable String tenantId,

            @Valid @RequestBody InviteMemberRequest request
    ) {

        var result = service.inviteMember(
                tenantId,
                request.email(),
                request.role()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.created(result));
    }

    @GetMapping("/tenant-invitations")
    public ResponseEntity<ApiResponse<List<TenantInvitationResponse>>>
    getMyInvitations() {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.getMyInvitations()
                        )
                );
    }

    @PostMapping("/tenant-invitations/{invitationId}/accept")
    public ResponseEntity<ApiResponse<TenantResponse>>
    acceptInvitation(@PathVariable String invitationId) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        ApiResponse.success(
                                service.acceptInvitation(invitationId)
                        )
                );
    }

    @PostMapping("/tenant-invitations/{invitationId}/decline")
    public ResponseEntity<ApiResponse<Void>>
    declineInvitation(@PathVariable String invitationId) {

        service.declineInvitation(invitationId);

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.empty());
    }

    @PutMapping("/tenants/{tenantId}/members/{memberId}/role")
    public ResponseEntity<ApiResponse<TenantMemberResponse>>
    updateRole(
            @PathVariable String tenantId,

            @PathVariable String memberId,

            @Valid @RequestBody UpdateMemberRoleRequest request
    ) {

        var result = service.updateRole(
                tenantId,
                memberId,
                request.role()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(result));
    }

    @DeleteMapping("/tenants/{tenantId}/members/{memberId}")
    public ResponseEntity<ApiResponse<Void>>
    disableMember(
            @PathVariable String tenantId,

            @PathVariable String memberId
    ) {

        service.disableMember(
                tenantId,
                memberId
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.empty());
    }
}