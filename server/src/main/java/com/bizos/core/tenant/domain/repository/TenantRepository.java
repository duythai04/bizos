package com.bizos.core.tenant.domain.repository;

import com.bizos.core.tenant.domain.model.Tenant;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface TenantRepository
        extends JpaRepository<Tenant, Long> {

    Optional<Tenant> findByPublicId(String publicId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select t
            from Tenant t
            where t.publicId = :publicId
            """)
    Optional<Tenant> findByPublicIdForUpdate(
            @Param("publicId") String publicId
    );
}