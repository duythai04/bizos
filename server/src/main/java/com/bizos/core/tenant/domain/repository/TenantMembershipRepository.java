package com.bizos.core.tenant.domain.repository;

import com.bizos.core.tenant.domain.enums.TenantMembershipStatus;
import com.bizos.core.tenant.domain.model.TenantMembership;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TenantMembershipRepository
        extends JpaRepository<TenantMembership, Long> {

    @EntityGraph(attributePaths = "tenant")
    Optional<TenantMembership> findByTenant_PublicIdAndUserId(
            String tenantPublicId,
            Long userId
    );

    @EntityGraph(attributePaths = "tenant")
    List<TenantMembership> findAllByUserIdAndStatusOrderByIdAsc(
            Long userId,
            TenantMembershipStatus status
    );

    boolean existsByTenant_IdAndUserId(
            Long tenantId,
            Long userId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select m
            from TenantMembership m
            where m.tenant.publicId = :tenantPublicId
              and m.userId = :userId
            """)
    Optional<TenantMembership> findMembershipForUpdate(
            @Param("tenantPublicId") String tenantPublicId,
            @Param("userId") Long userId
    );
}