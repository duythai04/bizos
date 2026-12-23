package com.bizos.core.tenant;

public enum TenantPermission {

    TENANT_READ(false),

    TENANT_UPDATE(true),

    MEMBER_READ(false),

    MEMBER_INVITE(true),

    MEMBER_UPDATE_ROLE(true),

    MEMBER_DISABLE(true),

    BRANCH_READ(false),

    BRANCH_CREATE(true),

    BRANCH_UPDATE(true),

    PRODUCT_READ(false),

    PRODUCT_ACTIVATE(true);

    private final boolean write;

    TenantPermission(boolean write) {

        this.write = write;
    }

    public boolean isWrite() {

        return write;
    }
}