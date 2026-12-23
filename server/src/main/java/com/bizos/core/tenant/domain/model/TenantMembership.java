package com.bizos.core.tenant.domain.model;

import com.bizos.core.tenant.domain.enums.TenantRole;
import com.bizos.core.tenant.domain.enums.TenantMembershipStatus;

import jakarta.persistence.*;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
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

    public static TenantMembership createOwner(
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

        membership.role = TenantRole.OWNER;

        membership.status = TenantMembershipStatus.ACTIVE;

        return membership;
    }

    public boolean isActive() {

        return status == TenantMembershipStatus.ACTIVE;
    }

    public boolean isOwner() {

        return role == TenantRole.OWNER;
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