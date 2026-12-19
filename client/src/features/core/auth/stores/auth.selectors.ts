import type {
  AuthSession,
  AuthSessionInfo,
  AuthState,
  AuthStatus,
  AuthUser,
} from "../types/auth-state.types";

export function selectAuthStatus(state: AuthState): AuthStatus {
  return state.status;
}

export function selectAuthSession(state: AuthState): AuthSession | null {
  return state.session;
}

export function selectAuthUser(state: AuthState): AuthUser | null {
  return state.session?.response.user ?? null;
}

export function selectAuthSessionInfo(
  state: AuthState,
): AuthSessionInfo | null {
  return state.session?.response.session ?? null;
}

export function selectIsAuthenticated(state: AuthState): boolean {
  return state.status === "authenticated";
}

export function selectIsBootstrapping(state: AuthState): boolean {
  return state.status === "idle" || state.status === "bootstrapping";
}

export function selectIsRefreshing(state: AuthState): boolean {
  return state.status === "refreshing";
}
