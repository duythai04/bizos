import { useSyncExternalStore } from "react";

import { tenantStore } from "../stores/tenant.store";

import {
  selectTenants,
  selectTenantStatus,
  selectActiveTenant,
  selectActiveTenantId,
  selectActiveTenantRole,
  selectHasActiveTenant,
  selectIsTenantLoading,
  selectTenantError,
} from "../stores/tenant.selectors";

export function useTenantState() {
  return useSyncExternalStore(
    tenantStore.subscribe,
    tenantStore.getState,
    tenantStore.getInitialState,
  );
}

export function useTenants() {
  return selectTenants(useTenantState());
}

export function useTenantStatus() {
  return selectTenantStatus(useTenantState());
}

export function useActiveTenant() {
  return selectActiveTenant(useTenantState());
}

export function useActiveTenantId() {
  return selectActiveTenantId(useTenantState());
}

export function useActiveTenantRole() {
  return selectActiveTenantRole(useTenantState());
}

export function useHasActiveTenant() {
  return selectHasActiveTenant(useTenantState());
}

export function useIsTenantLoading() {
  return selectIsTenantLoading(useTenantState());
}

export function useTenantError() {
  return selectTenantError(useTenantState());
}

const tenantActions = Object.freeze({
  loadTenants: tenantStore.loadTenants,

  selectTenant: tenantStore.selectTenant,

  clearActiveTenant: tenantStore.clearActiveTenant,
});

export function useTenantActions() {
  return tenantActions;
}
