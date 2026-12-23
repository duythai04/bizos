package com.bizos.core.branch.domain.repository;

import com.bizos.core.branch.domain.model.Branch;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BranchRepository
        extends JpaRepository<Branch, Long> {

    List<Branch> findAllByTenantIdOrderByIdAsc(
            Long tenantId
    );

    Optional<Branch> findByTenantIdAndPublicId(
            Long tenantId,
            String publicId
    );
}