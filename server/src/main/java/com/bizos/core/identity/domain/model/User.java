package com.bizos.core.identity.domain.model;

import com.bizos.core.identity.domain.enums.UserStatus;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;

@Getter
@Entity
@Table(name = "users")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "public_id", nullable = false,
            unique = true, updatable = false,
            length = 36, columnDefinition = "CHAR(36)")
    private String publicId;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "phone_number", length = 20)
    private String phoneNumber;

    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30,
            columnDefinition = "VARCHAR(30)")
    private UserStatus status;

    @Column(name = "email_verified_at")
    private Instant emailVerifiedAt;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(nullable = false)
    private Long version;

    public static User register(String email, String fullName) {
        User user = new User();

        user.publicId = UUID.randomUUID().toString();
        user.email = normalizeEmail(email);
        user.fullName = Objects.requireNonNull(fullName).trim();
        user.status = UserStatus.PENDING_VERIFICATION;

        return user;
    }

    public static String normalizeEmail(String email) {
        return Objects.requireNonNull(email)
                .trim()
                .toLowerCase(Locale.ROOT);
    }

    public void verifyEmail() {
        if (status != UserStatus.PENDING_VERIFICATION) {
            throw new IllegalStateException(
                    "Account is not pending verification"
            );
        }

        emailVerifiedAt = Instant.now();
        status = UserStatus.ACTIVE;
    }

    public void recordLogin() {
        if (!canLogin()) {
            throw new IllegalStateException(
                    "Account cannot login"
            );
        }

        lastLoginAt = Instant.now();
    }

    public void suspend() {
        if (status != UserStatus.ACTIVE) {
            throw new IllegalStateException(
                    "Only active accounts can be suspended"
            );
        }

        status = UserStatus.SUSPENDED;
    }

    public void reactivate() {
        if (status != UserStatus.SUSPENDED
                || emailVerifiedAt == null) {
            throw new IllegalStateException(
                    "Account cannot be reactivated"
            );
        }

        status = UserStatus.ACTIVE;
    }

    public void disable() {
        status = UserStatus.DISABLED;
    }

    public void updateProfile(
            String fullName,
            String phoneNumber,
            String avatarUrl
    ) {
        this.fullName = Objects.requireNonNull(fullName).trim();
        this.phoneNumber = phoneNumber;
        this.avatarUrl = avatarUrl;
    }

    public boolean isEmailVerified() {
        return emailVerifiedAt != null;
    }

    public boolean canLogin() {
        return status == UserStatus.ACTIVE
                && isEmailVerified();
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