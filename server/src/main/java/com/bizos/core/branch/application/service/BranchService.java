package com.bizos.core.branch.application.service;

import com.bizos.core.branch.api.dto.BranchDtos.BranchRequest;
import com.bizos.core.branch.api.dto.BranchDtos.BranchResponse;
import com.bizos.core.branch.domain.model.Branch;
import com.bizos.core.branch.domain.repository.BranchRepository;

import com.bizos.core.tenant.TenantAccess;
import com.bizos.core.tenant.TenantPermission;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BranchService {

    private final TenantAccess tenantAccess;

    private final BranchRepository branchRepository;

    public BranchService(
            TenantAccess tenantAccess,
            BranchRepository branchRepository
    ) {

        this.tenantAccess = tenantAccess;

        this.branchRepository = branchRepository;
    }

    @Transactional
    public BranchResponse createBranch(
            String tenantPublicId,
            BranchRequest request
    ) {

        var context = tenantAccess.requireWrite(
                tenantPublicId,
                TenantPermission.BRANCH_CREATE
        );

        Branch branch = Branch.create(
                context.tenantId(),
                request.name(),
                request.address()
        );

        return BranchResponse.from(
                branchRepository.save(branch)
        );
    }

    @Transactional(readOnly = true)
    public List<BranchResponse> getBranches(
            String tenantPublicId
    ) {

        var context = tenantAccess.requireRead(
                tenantPublicId,
                TenantPermission.BRANCH_READ
        );

        return branchRepository
                .findAllByTenantIdOrderByIdAsc(
                        context.tenantId()
                )
                .stream()
                .map(BranchResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public BranchResponse getBranch(
            String tenantPublicId,
            String branchPublicId
    ) {

        var context = tenantAccess.requireRead(
                tenantPublicId,
                TenantPermission.BRANCH_READ
        );

        return BranchResponse.from(
                findBranch(
                        context.tenantId(),
                        branchPublicId
                )
        );
    }

    @Transactional
    public BranchResponse updateBranch(
            String tenantPublicId,
            String branchPublicId,
            BranchRequest request
    ) {

        var context = tenantAccess.requireWrite(
                tenantPublicId,
                TenantPermission.BRANCH_UPDATE
        );

        Branch branch = findBranch(
                context.tenantId(),
                branchPublicId
        );

        branch.update(
                request.name(),
                request.address()
        );

        return BranchResponse.from(branch);
    }

    @Transactional
    public BranchResponse updateStatus(
            String tenantPublicId,
            String branchPublicId,
            Branch.Status status
    ) {

        var context = tenantAccess.requireWrite(
                tenantPublicId,
                TenantPermission.BRANCH_UPDATE
        );

        Branch branch = findBranch(
                context.tenantId(),
                branchPublicId
        );

        branch.changeStatus(status);

        return BranchResponse.from(branch);
    }

    private Branch findBranch(
            Long tenantId,
            String branchPublicId
    ) {

        return branchRepository
                .findByTenantIdAndPublicId(
                        tenantId,
                        branchPublicId
                )
                .orElseThrow(() ->
                        new BusinessException(
                                ErrorCode.RESOURCE_NOT_FOUND,
                                "Branch not found"
                        )
                );
    }
}