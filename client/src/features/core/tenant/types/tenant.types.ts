import type { z } from "zod";

import type {
  tenantRoleSchema,
  assignableTenantRoleSchema,
  tenantStatusSchema,
  tenantMembershipStatusSchema,
  branchStatusSchema,
  tenantNameRequestSchema,
  inviteMemberRequestSchema,
  updateMemberRoleRequestSchema,
  branchRequestSchema,
  branchStatusRequestSchema,
  tenantResponseSchema,
  tenantMemberResponseSchema,
  tenantInvitationResponseSchema,
  branchResponseSchema,
  productResponseSchema,
} from "../schemas/tenant.schemas";

export type TenantRole = z.infer<typeof tenantRoleSchema>;

export type AssignableTenantRole = z.infer<typeof assignableTenantRoleSchema>;

export type TenantStatus = z.infer<typeof tenantStatusSchema>;

export type TenantMembershipStatus = z.infer<
  typeof tenantMembershipStatusSchema
>;

export type BranchStatus = z.infer<typeof branchStatusSchema>;

export type TenantNameRequest = z.infer<typeof tenantNameRequestSchema>;

export type InviteMemberRequest = z.infer<typeof inviteMemberRequestSchema>;

export type UpdateMemberRoleRequest = z.infer<
  typeof updateMemberRoleRequestSchema
>;

export type BranchRequest = z.input<typeof branchRequestSchema>;

export type BranchStatusRequest = z.infer<typeof branchStatusRequestSchema>;

export type TenantResponse = z.infer<typeof tenantResponseSchema>;

export type TenantMemberResponse = z.infer<typeof tenantMemberResponseSchema>;

export type TenantInvitationResponse = z.infer<
  typeof tenantInvitationResponseSchema
>;

export type BranchResponse = z.infer<typeof branchResponseSchema>;

export type ProductResponse = z.infer<typeof productResponseSchema>;

export interface TenantRequestOptions {
  signal?: AbortSignal;
}
