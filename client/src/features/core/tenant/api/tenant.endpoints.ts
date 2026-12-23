import {
  parseTenantRequest,
  productCodeSchema,
  tenantPublicIdSchema,
} from "../schemas/tenant.schemas";

function id(value: string): string {
  return encodeURIComponent(parseTenantRequest(tenantPublicIdSchema, value));
}

function productCode(value: string): string {
  return encodeURIComponent(parseTenantRequest(productCodeSchema, value));
}

function tenantPath(tenantId: string): string {
  return `/tenants/${id(tenantId)}`;
}

export const TENANT_ENDPOINTS = {
  tenants: "/tenants",

  tenant: tenantPath,

  members: (tenantId: string) => `${tenantPath(tenantId)}/members`,

  inviteMember: (tenantId: string) =>
    `${tenantPath(tenantId)}/members/invitations`,

  memberRole: (tenantId: string, memberId: string) =>
    `${tenantPath(tenantId)}/members/${id(memberId)}/role`,

  member: (tenantId: string, memberId: string) =>
    `${tenantPath(tenantId)}/members/${id(memberId)}`,

  invitations: "/tenant-invitations",

  acceptInvitation: (invitationId: string) =>
    `/tenant-invitations/${id(invitationId)}/accept`,

  declineInvitation: (invitationId: string) =>
    `/tenant-invitations/${id(invitationId)}/decline`,

  branches: (tenantId: string) => `${tenantPath(tenantId)}/branches`,

  branch: (tenantId: string, branchId: string) =>
    `${tenantPath(tenantId)}/branches/${id(branchId)}`,

  branchStatus: (tenantId: string, branchId: string) =>
    `${tenantPath(tenantId)}/branches/${id(branchId)}/status`,

  products: (tenantId: string) => `${tenantPath(tenantId)}/products`,

  activateProduct: (tenantId: string, code: string) =>
    `${tenantPath(tenantId)}/products/${productCode(code)}/activate`,

  productAccess: (tenantId: string, code: string) =>
    `${tenantPath(tenantId)}/products/${productCode(code)}/access`,
} as const;
