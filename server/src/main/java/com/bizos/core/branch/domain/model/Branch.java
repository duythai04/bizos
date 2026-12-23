package com.bizos.core.branch.domain.model;

import jakarta.persistence.*;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Getter
@Entity
@Table(name = "branches")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Branch {

    public enum Status {

        ACTIVE,

        DISABLED
    }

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

    @Column(
            name = "tenant_id",
            nullable = false,
            updatable = false
    )
    private Long tenantId;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 500)
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30,
            columnDefinition = "VARCHAR(30)"
    )
    private Status status;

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

    public static Branch create(
            Long tenantId,
            String name,
            String address
    ) {

        if (tenantId == null || tenantId <= 0) {

            throw new IllegalArgumentException(
                    "Invalid tenant ID"
            );
        }

        Branch branch = new Branch();

        branch.publicId = UUID.randomUUID().toString();

        branch.tenantId = tenantId;

        branch.update(name, address);

        branch.status = Status.ACTIVE;

        return branch;
    }

    public void update(
            String name,
            String address
    ) {

        if (name == null
                || name.isBlank()
                || name.strip().length() > 150) {

            throw new IllegalArgumentException(
                    "Invalid branch name"
            );
        }

        if (address != null
                && address.strip().length() > 500) {

            throw new IllegalArgumentException(
                    "Invalid branch address"
            );
        }

        this.name = name.strip();

        this.address = address == null || address.isBlank()
                ? null
                : address.strip();
    }

    public void changeStatus(Status status) {

        this.status = Objects.requireNonNull(status);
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