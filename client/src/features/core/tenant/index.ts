export { tenantApi, createTenantApi, TENANT_ENDPOINTS } from "./api";

export { tenantStore } from "./stores/tenant.store";

export {
  useTenantState,
  useTenants,
  useTenantStatus,
  useActiveTenant,
  useActiveTenantId,
  useActiveTenantRole,
  useHasActiveTenant,
  useIsTenantLoading,
  useTenantError,
  useTenantActions,
} from "./hooks/useTenantState";

export type {
  TenantRole,
  AssignableTenantRole,
  TenantStatus,
  TenantMembershipStatus,
  BranchStatus,
  TenantNameRequest,
  InviteMemberRequest,
  UpdateMemberRoleRequest,
  BranchRequest,
  BranchStatusRequest,
  TenantResponse,
  TenantMemberResponse,
  TenantInvitationResponse,
  BranchResponse,
  ProductResponse,
  TenantRequestOptions,
} from "./types/tenant.types";

export type {
  TenantIdentity,
  TenantState,
  TenantLoadResult,
  TenantStatus as TenantStoreStatus,
} from "./types/tenant-state.types";
