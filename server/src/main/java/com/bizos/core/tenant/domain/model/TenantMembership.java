package com.bizos.core.tenant.domain.model;

import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.enums.TenantMembershipStatus;

import jakarta.persistence.*;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.Duration;
import java.util.Objects;
import java.util.UUID;

@Getter
@Entity
@Table(
        name = "tenant_memberships",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_tenant_memberships_tenant_user",
                        columnNames = {
                                "tenant_id",
                                "user_id"
                        }
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TenantMembership {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
            name = "public_id",
            nullable = false,
            unique = true,
            updatable = false,
            length = 36,
            columnDefinition = "CHAR(36)"
    )
    private String publicId;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "tenant_id",
            nullable = false,
            updatable = false
    )
    private Tenant tenant;

    @Column(
            name = "user_id",
            nullable = false,
            updatable = false
    )
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30,
            columnDefinition = "VARCHAR(30)"
    )
    private TenantRole role;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30,
            columnDefinition = "VARCHAR(30)"
    )
    private TenantMembershipStatus status;

    @Column(
            name = "invitation_public_id",
            unique = true,
            length = 36,
            columnDefinition = "CHAR(36)"
    )
    private String invitationPublicId;

    @Column(name = "invitation_expires_at")
    private Instant invitationExpiresAt;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(nullable = false)
    private Long version;

    private static TenantMembership create(
            Tenant tenant,
            Long userId
    ) {

        Objects.requireNonNull(tenant);

        if (!tenant.isActive()) {

            throw new IllegalStateException(
                    "Tenant is not active"
            );
        }

        if (userId == null || userId <= 0) {

            throw new IllegalArgumentException(
                    "Invalid user ID"
            );
        }

        TenantMembership membership = new TenantMembership();

        membership.publicId = UUID.randomUUID().toString();

        membership.tenant = tenant;

        membership.userId = userId;

        return membership;
    }

    public static TenantMembership createOwner(
            Tenant tenant,
            Long userId
    ) {

        TenantMembership membership = create(
                tenant,
                userId
        );

        membership.role = TenantRole.OWNER;

        membership.status = TenantMembershipStatus.ACTIVE;

        return membership;
    }

    public static TenantMembership invite(
            Tenant tenant,
            Long userId,
            TenantRole role,
            Instant now
    ) {

        TenantMembership membership = create(
                tenant,
                userId
        );

        membership.status = TenantMembershipStatus.DISABLED;

        membership.startInvitation(role, now);

        return membership;
    }

    public void startInvitation(
            TenantRole role,
            Instant now
    ) {

        requireAssignableRole(role);

        if (isOwner()
                || isActive()
                || isPendingInvitation(now)) {

            throw new IllegalStateException(
                    "Membership cannot be invited"
            );
        }

        this.role = role;

        this.status = TenantMembershipStatus.PENDING;

        this.invitationPublicId =
                UUID.randomUUID().toString();

        this.invitationExpiresAt =
                now.plus(Duration.ofDays(7));
    }

    public void acceptInvitation(Instant now) {

        if (!isPendingInvitation(now)) {

            throw new IllegalStateException(
                    "Invitation is invalid or expired"
            );
        }

        status = TenantMembershipStatus.ACTIVE;

        clearInvitation();
    }

    public void declineInvitation(Instant now) {

        if (!isPendingInvitation(now)) {

            throw new IllegalStateException(
                    "Invitation is invalid or expired"
            );
        }

        status = TenantMembershipStatus.DISABLED;

        clearInvitation();
    }

    public void changeRole(TenantRole role) {

        requireAssignableRole(role);

        if (!isActive() || isOwner()) {

            throw new IllegalStateException(
                    "Membership role cannot be changed"
            );
        }

        this.role = role;
    }

    public void disable() {

        if (isOwner()) {

            throw new IllegalStateException(
                    "Owner membership cannot be disabled"
            );
        }

        status = TenantMembershipStatus.DISABLED;

        clearInvitation();
    }

    public boolean isPendingInvitation(Instant now) {

        return status == TenantMembershipStatus.PENDING
                && invitationPublicId != null
                && invitationExpiresAt != null
                && invitationExpiresAt.isAfter(now);
    }

    public boolean isActive() {

        return status == TenantMembershipStatus.ACTIVE;
    }

    public boolean isOwner() {

        return role == TenantRole.OWNER;
    }

    private static void requireAssignableRole(TenantRole role) {

        if (role == null || role == TenantRole.OWNER) {

            throw new IllegalArgumentException(
                    "Role cannot be assigned"
            );
        }
    }

    private void clearInvitation() {

        invitationPublicId = null;

        invitationExpiresAt = null;
    }

    @PrePersist
    protected void onCreate() {

        Instant now = Instant.now();

        createdAt = now;

        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {

        updatedAt = Instant.now();
    }
}