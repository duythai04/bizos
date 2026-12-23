import type { TenantState } from "../types/tenant-state.types";

export function selectTenantStatus(state: TenantState) {
  return state.status;
}

export function selectTenants(state: TenantState) {
  return state.tenants;
}

export function selectActiveTenant(state: TenantState) {
  if (state.status !== "success" || !state.identity || !state.activeTenantId) {
    return null;
  }

  return (
    state.tenants.find(
      (tenant) =>
        tenant.publicId === state.activeTenantId && tenant.status === "ACTIVE",
    ) ?? null
  );
}

export function selectActiveTenantId(state: TenantState) {
  return selectActiveTenant(state)?.publicId ?? null;
}

export function selectActiveTenantRole(state: TenantState) {
  return selectActiveTenant(state)?.role ?? null;
}

export function selectHasActiveTenant(state: TenantState): boolean {
  return selectActiveTenant(state) !== null;
}

export function selectIsTenantLoading(state: TenantState): boolean {
  return state.status === "loading";
}

export function selectTenantError(state: TenantState) {
  return state.errorMessage;
}
