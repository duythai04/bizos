import type { authApi } from "../api/auth.api";

export type AuthLoginResponse = Awaited<ReturnType<typeof authApi.login>>;

export type AuthUser = AuthLoginResponse["user"];

export type AuthSessionInfo = AuthLoginResponse["session"];

export interface AuthSession {
  readonly response: AuthLoginResponse;

  readonly accessTokenExpiresAt: number;
}

export type AuthAnonymousReason =
  | "manual"
  | "logout"
  | "password-reset"
  | "expired"
  | "no-session";

export interface AuthIdleState {
  readonly status: "idle";
  readonly session: null;
}

export interface AuthBootstrapState {
  readonly status: "bootstrapping";
  readonly session: null;
}

export interface AuthAuthenticatedState {
  readonly status: "authenticated";
  readonly session: AuthSession;
}

export interface AuthAnonymousState {
  readonly status: "anonymous";
  readonly session: null;
  readonly reason: AuthAnonymousReason;
}

export interface AuthUnavailableState {
  readonly status: "unavailable";
  readonly session: null;
}

export type AuthState =
  | AuthIdleState
  | AuthBootstrapState
  | AuthAuthenticatedState
  | AuthAnonymousState
  | AuthUnavailableState;

export type AuthStatus = AuthState["status"];

export type AuthBootstrapFailure = "anonymous" | "unavailable";
