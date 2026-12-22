import type { authApi } from "../api/auth.api";

export type AuthLoginResponse = Awaited<ReturnType<typeof authApi.login>>;

export type AuthRefreshResponse = Awaited<ReturnType<typeof authApi.refresh>>;

export type AuthRefreshedTokens = Pick<
  AuthRefreshResponse,
  "accessToken" | "tokenType" | "expiresIn"
>;

export type AuthUser = AuthLoginResponse["user"];

export interface AuthUserProfileUpdate {
  readonly userPublicId: string;

  readonly sessionPublicId: string;

  readonly fullName: string;
}

export type AuthSessionInfo = AuthLoginResponse["session"];

export interface AuthSession {
  readonly response: AuthLoginResponse;

  readonly accessTokenExpiresAt: number;
}

export interface AuthLoggingOutState {
  readonly status: "logging-out";
  readonly session: AuthSession;
}

export type AuthAnonymousReason =
  | "manual"
  | "logout"
  | "logout-all"
  | "password-reset"
  | "password-changed"
  | "password-change-uncertain"
  | "expired"
  | "no-session"
  | "remote-logout"
  | "remote-password-reset"
  | "remote-password-changed"
  | "remote-session-changed";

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

export interface AuthRefreshingState {
  readonly status: "refreshing";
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
  | AuthRefreshingState
  | AuthLoggingOutState
  | AuthAnonymousState
  | AuthUnavailableState;

export type AuthStatus = AuthState["status"];

export type AuthBootstrapFailure = "anonymous" | "unavailable";

export type AuthRefreshFailure = "invalid-session" | "temporary";
