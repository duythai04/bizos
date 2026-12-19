import { useSyncExternalStore } from "react";

import { authStore } from "../stores/auth.store";

import {
  selectAuthSession,
  selectAuthSessionInfo,
  selectAuthStatus,
  selectAuthUser,
  selectIsAuthenticated,
  selectIsBootstrapping,
  selectIsRefreshing,
} from "../stores/auth.selectors";

export function useAuthState() {
  return useSyncExternalStore(
    authStore.subscribe,
    authStore.getState,
    authStore.getInitialState,
  );
}

export function useAuthStatus() {
  return selectAuthStatus(useAuthState());
}

export function useAuthSession() {
  return selectAuthSession(useAuthState());
}

export function useAuthUser() {
  return selectAuthUser(useAuthState());
}

export function useAuthSessionInfo() {
  return selectAuthSessionInfo(useAuthState());
}

export function useIsAuthenticated() {
  return selectIsAuthenticated(useAuthState());
}

export function useIsBootstrapping() {
  return selectIsBootstrapping(useAuthState());
}

export function useIsRefreshing() {
  return selectIsRefreshing(useAuthState());
}
