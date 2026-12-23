package com.bizos.core.tenant.domain.model;

import com.bizos.core.tenant.domain.enums.TenantStatus;

import jakarta.persistence.*;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Getter
@Entity
@Table(name = "tenants")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Tenant {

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

    @Column(nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30,
            columnDefinition = "VARCHAR(30)"
    )
    private TenantStatus status;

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

    public static Tenant create(String name) {

        Tenant tenant = new Tenant();

        tenant.publicId = UUID.randomUUID().toString();

        tenant.name = normalizeName(name);

        tenant.status = TenantStatus.ACTIVE;

        return tenant;
    }

    public void rename(String name) {

        this.name = normalizeName(name);
    }

    public void suspend() {

        if (status != TenantStatus.ACTIVE) {
            throw new IllegalStateException(
                    "Only active tenants can be suspended"
            );
        }

        status = TenantStatus.SUSPENDED;
    }

    public void reactivate() {

        if (status != TenantStatus.SUSPENDED) {
            throw new IllegalStateException(
                    "Only suspended tenants can be reactivated"
            );
        }

        status = TenantStatus.ACTIVE;
    }

    public boolean isActive() {

        return status == TenantStatus.ACTIVE;
    }

    private static String normalizeName(String name) {

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Tenant name is required"
            );
        }

        String normalized = name.strip();

        if (normalized.length() > 150) {
            throw new IllegalArgumentException(
                    "Tenant name must not exceed 150 characters"
            );
        }

        return normalized;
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