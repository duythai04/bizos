package com.bizos.core.tenant.application.service;

import com.bizos.core.identity.TenantIdentityAccess;

import com.bizos.core.tenant.api.dto.response.TenantInvitationResponse;
import com.bizos.core.tenant.api.dto.response.TenantMemberResponse;
import com.bizos.core.tenant.api.dto.response.TenantResponse;

import com.bizos.core.tenant.domain.enums.TenantMembershipStatus;
import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.model.Tenant;
import com.bizos.core.tenant.domain.model.TenantMembership;
import com.bizos.core.tenant.domain.repository.TenantMembershipRepository;
import com.bizos.core.tenant.domain.repository.TenantRepository;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class TenantMembershipService {

    private final TenantIdentityAccess identityAccess;

    private final TenantRepository tenantRepository;

    private final TenantMembershipRepository membershipRepository;

    public TenantMembershipService(
            TenantIdentityAccess identityAccess,
            TenantRepository tenantRepository,
            TenantMembershipRepository membershipRepository
    ) {

        this.identityAccess = identityAccess;

        this.tenantRepository = tenantRepository;

        this.membershipRepository = membershipRepository;
    }

    @Transactional(readOnly = true)
    public List<TenantMemberResponse> getMembers(
            String tenantPublicId
    ) {

        Long userId = identityAccess.requireActiveUserId();

        var actor = membershipRepository
                .findByTenant_PublicIdAndUserId(
                        tenantPublicId,
                        userId
                )
                .orElseThrow(this::notFound);

        requireManager(actor);

        var members = membershipRepository
                .findAllByTenant_PublicIdOrderByIdAsc(
                        tenantPublicId
                );

        var accounts = identityAccess.getMemberAccounts(
                members.stream()
                        .map(TenantMembership::getUserId)
                        .toList()
        );

        return members.stream()
                .map(member -> toResponse(member, accounts))
                .toList();
    }

    @Transactional
    public TenantMemberResponse inviteMember(
            String tenantPublicId,
            String email,
            TenantRole role
    ) {

        Long actorId = identityAccess
                .requireActiveUserIdForUpdate();

        Tenant tenant = lockTenant(tenantPublicId);

        TenantMembership actor = lockManager(
                tenantPublicId,
                actorId
        );

        requireManageableRole(actor, role);

        Long targetUserId = identityAccess
                .findActiveUserIdByEmail(email)
                .orElseThrow(() ->
                        new BusinessException(
                                ErrorCode.RESOURCE_NOT_FOUND,
                                "Account is not available for invitation"
                        )
                );

        if (actorId.equals(targetUserId)) {

            throw forbidden();
        }

        Instant now = Instant.now();

        var existing = membershipRepository
                .findMembershipForUpdate(
                        tenantPublicId,
                        targetUserId
                );

        TenantMembership membership;

        if (existing.isPresent()) {

            membership = existing.get();

            requireManageableRole(
                    actor,
                    membership.getRole()
            );

            if (membership.isActive()
                    || membership.isPendingInvitation(now)) {

                throw new BusinessException(
                        ErrorCode.CONFLICT,
                        "Membership or invitation already exists"
                );
            }

            membership.startInvitation(role, now);

        } else {

            membership = TenantMembership.invite(
                    tenant,
                    targetUserId,
                    role,
                    now
            );
        }

        return toResponse(
                membershipRepository.save(membership)
        );
    }

    @Transactional(readOnly = true)
    public List<TenantInvitationResponse> getMyInvitations() {

        Long userId = identityAccess.requireActiveUserId();

        Instant now = Instant.now();

        return membershipRepository
                .findAllByUserIdAndStatusOrderByIdAsc(
                        userId,
                        TenantMembershipStatus.PENDING
                )
                .stream()
                .filter(member -> member.getTenant().isActive())
                .filter(member -> member.isPendingInvitation(now))
                .map(TenantInvitationResponse::from)
                .toList();
    }

    @Transactional
    public TenantResponse acceptInvitation(
            String invitationPublicId
    ) {

        TenantMembership membership =
                requireLockedInvitation(invitationPublicId);

        membership.acceptInvitation(Instant.now());

        return TenantResponse.from(membership);
    }

    @Transactional
    public void declineInvitation(
            String invitationPublicId
    ) {

        TenantMembership membership =
                requireLockedInvitation(invitationPublicId);

        membership.declineInvitation(Instant.now());
    }

    @Transactional
    public TenantMemberResponse updateRole(
            String tenantPublicId,
            String membershipPublicId,
            TenantRole role
    ) {

        Long actorId = identityAccess
                .requireActiveUserIdForUpdate();

        lockTenant(tenantPublicId);

        TenantMembership actor = lockManager(
                tenantPublicId,
                actorId
        );

        TenantMembership target = lockTarget(
                tenantPublicId,
                membershipPublicId
        );

        requireTargetPermission(actor, target);

        requireManageableRole(actor, role);

        if (!target.isActive()) {

            throw new BusinessException(
                    ErrorCode.CONFLICT,
                    "Membership is not active"
            );
        }

        target.changeRole(role);

        return toResponse(target);
    }

    @Transactional
    public void disableMember(
            String tenantPublicId,
            String membershipPublicId
    ) {

        Long actorId = identityAccess
                .requireActiveUserIdForUpdate();

        lockTenant(tenantPublicId);

        TenantMembership actor = lockManager(
                tenantPublicId,
                actorId
        );

        TenantMembership target = lockTarget(
                tenantPublicId,
                membershipPublicId
        );

        requireTargetPermission(actor, target);

        target.disable();
    }

    private Tenant lockTenant(String tenantPublicId) {

        Tenant tenant = tenantRepository
                .findByPublicIdForUpdate(tenantPublicId)
                .orElseThrow(this::notFound);

        if (!tenant.isActive()) {

            throw notFound();
        }

        return tenant;
    }

    private TenantMembership lockManager(
            String tenantPublicId,
            Long actorId
    ) {

        TenantMembership actor = membershipRepository
                .findMembershipForUpdate(
                        tenantPublicId,
                        actorId
                )
                .orElseThrow(this::notFound);

        requireManager(actor);

        return actor;
    }

    private TenantMembership lockTarget(
            String tenantPublicId,
            String membershipPublicId
    ) {

        return membershipRepository
                .findTargetMemberForUpdate(
                        tenantPublicId,
                        membershipPublicId
                )
                .orElseThrow(this::notFound);
    }

    private TenantMembership requireLockedInvitation(
            String invitationPublicId
    ) {

        Long userId = identityAccess
                .requireActiveUserIdForUpdate();

        String tenantPublicId = membershipRepository
                .findInvitationTenant(
                        invitationPublicId,
                        userId
                )
                .orElseThrow(this::notFound);

        lockTenant(tenantPublicId);

        TenantMembership membership = membershipRepository
                .findInvitationForUpdate(
                        invitationPublicId,
                        userId
                )
                .orElseThrow(this::notFound);

        if (!membership.isPendingInvitation(Instant.now())) {

            throw notFound();
        }

        return membership;
    }

    private void requireManager(TenantMembership actor) {

        if (!actor.isActive()
                || !actor.getTenant().isActive()) {

            throw notFound();
        }

        if (actor.getRole() != TenantRole.OWNER
                && actor.getRole() != TenantRole.ADMIN) {

            throw forbidden();
        }
    }

    private void requireManageableRole(
            TenantMembership actor,
            TenantRole role
    ) {

        if (role == null || role == TenantRole.OWNER) {

            throw forbidden();
        }

        if (actor.getRole() == TenantRole.OWNER) {

            return;
        }

        if (actor.getRole() == TenantRole.ADMIN
                && role != TenantRole.ADMIN) {

            return;
        }

        throw forbidden();
    }

    private void requireTargetPermission(
            TenantMembership actor,
            TenantMembership target
    ) {

        if (actor.getUserId().equals(target.getUserId())) {

            throw forbidden();
        }

        requireManageableRole(actor, target.getRole());
    }

    private TenantMemberResponse toResponse(
            TenantMembership member
    ) {

        return toResponse(
                member,
                identityAccess.getMemberAccounts(
                        List.of(member.getUserId())
                )
        );
    }

    private TenantMemberResponse toResponse(
            TenantMembership member,

            Map<Long, TenantIdentityAccess.MemberAccount> accounts
    ) {

        var account = Objects.requireNonNull(
                accounts.get(member.getUserId())
        );

        return new TenantMemberResponse(
                member.getPublicId(),
                account.publicId(),
                account.fullName(),
                account.email(),
                member.getRole(),
                member.getStatus(),
                member.getInvitationExpiresAt()
        );
    }

    private BusinessException forbidden() {

        return new BusinessException(
                ErrorCode.FORBIDDEN,
                "Insufficient tenant permissions"
        );
    }

    private BusinessException notFound() {

        return new BusinessException(
                ErrorCode.RESOURCE_NOT_FOUND,
                "Tenant, membership or invitation not found"
        );
    }
}