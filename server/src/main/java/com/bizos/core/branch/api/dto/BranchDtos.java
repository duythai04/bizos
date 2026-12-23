package com.bizos.core.branch.api.dto;

import com.bizos.core.branch.domain.model.Branch;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class BranchDtos {

    private BranchDtos() {
    }

    public record BranchRequest(

            @NotBlank
            @Size(max = 150)
            String name,

            @Size(max = 500)
            String address

    ) {
    }

    public record StatusRequest(

            @NotNull
            Branch.Status status

    ) {
    }

    public record BranchResponse(

            String publicId,

            String name,

            String address,

            Branch.Status status

    ) {

        public static BranchResponse from(Branch branch) {

            return new BranchResponse(
                    branch.getPublicId(),
                    branch.getName(),
                    branch.getAddress(),
                    branch.getStatus()
            );
        }
    }
}