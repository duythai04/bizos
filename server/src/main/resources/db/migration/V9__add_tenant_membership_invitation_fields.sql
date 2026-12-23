ALTER TABLE tenant_memberships
    DROP CHECK chk_tenant_memberships_status,

    ADD COLUMN invitation_public_id CHAR(36) NULL,

    ADD COLUMN invitation_expires_at DATETIME(6) NULL,

    ADD CONSTRAINT uk_membership_invitation_public_id
        UNIQUE (invitation_public_id),

    ADD CONSTRAINT chk_tenant_memberships_status
        CHECK (
            status IN ('PENDING', 'ACTIVE', 'DISABLED')
        ),

    ADD CONSTRAINT chk_membership_invitation
        CHECK (
            (
                status = 'PENDING'
                AND invitation_public_id IS NOT NULL
                AND invitation_expires_at IS NOT NULL
            )
            OR
            (
                status IN ('ACTIVE', 'DISABLED')
                AND invitation_public_id IS NULL
                AND invitation_expires_at IS NULL
            )
        );