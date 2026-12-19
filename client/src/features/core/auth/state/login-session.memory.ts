import type { AuthLoginResponse, AuthSession } from "../types/auth-state.types";

import { authStore } from "../stores/auth.store";

import { useAuthSession } from "../hooks/useAuthState";

export type LoginSession = AuthSession;

export function getLoginSession(): LoginSession | null {
  return authStore.getSession();
}

export function setLoginSession(response: AuthLoginResponse): void {
  authStore.setAuthenticated(response);
}

export function clearLoginSession(): void {
  authStore.clearSession("manual");
}

export function useLoginSession(): LoginSession | null {
  return useAuthSession();
}
