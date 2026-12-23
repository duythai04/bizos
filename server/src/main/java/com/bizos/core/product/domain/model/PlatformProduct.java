package com.bizos.core.product.domain.model;

import jakarta.persistence.*;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "platform_products")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PlatformProduct {

    public enum Status {

        ACTIVE,

        DISABLED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
            nullable = false,
            unique = true,
            updatable = false,
            length = 50
    )
    private String code;

    @Column(nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30,
            columnDefinition = "VARCHAR(30)"
    )
    private Status status;

    public boolean isActive() {

        return status == Status.ACTIVE;
    }
}