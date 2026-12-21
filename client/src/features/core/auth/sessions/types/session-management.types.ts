import type {
  UserSession,
  SessionRevocationResponse,
  LogoutAllResponse,
} from "../../types";

import type { AuthUser, AuthSessionInfo } from "../../types/auth-state.types";

export interface SessionIdentity {
  readonly userPublicId: AuthUser["publicId"];

  readonly sessionPublicId: AuthSessionInfo["publicId"];
}

export type ManagedSession = Readonly<UserSession>;

export interface SessionListSnapshot {
  readonly identity: SessionIdentity;

  readonly sessions: readonly ManagedSession[];
}

export type SessionManagementErrorReason =
  | "network"
  | "timeout"
  | "unauthorized"
  | "forbidden"
  | "not-found"
  | "rate-limited"
  | "invalid-response"
  | "invalid-session"
  | "current-session"
  | "csrf"
  | "server"
  | "uncertain"
  | "unknown";

export interface SessionManagementError {
  readonly reason: SessionManagementErrorReason;

  readonly message: string;

  readonly retryAfterSeconds: number | null;
}

export interface SessionListIdleState {
  readonly status: "idle";
}

export interface SessionListLoadingState {
  readonly status: "loading";

  readonly identity: SessionIdentity;
}

export interface SessionListSuccessState {
  readonly status: "success";

  readonly snapshot: SessionListSnapshot;
}

export interface SessionListErrorState {
  readonly status: "error";

  readonly identity: SessionIdentity;

  readonly error: SessionManagementError;
}

export type SessionListState =
  | SessionListIdleState
  | SessionListLoadingState
  | SessionListSuccessState
  | SessionListErrorState;

export interface SessionMutationIdleState {
  readonly status: "idle";
}

export interface SessionRevokingState {
  readonly status: "revoking";

  readonly identity: SessionIdentity;

  readonly targetPublicId: ManagedSession["publicId"];
}

export interface SessionLoggingOutAllState {
  readonly status: "logging-out-all";

  readonly identity: SessionIdentity;
}

export type SessionMutationState =
  | SessionMutationIdleState
  | SessionRevokingState
  | SessionLoggingOutAllState;

export type SessionOperationResult<T> =
  | {
      readonly status: "success";

      readonly data: T;
    }
  | {
      readonly status: "failed";

      readonly error: SessionManagementError;
    }
  | {
      readonly status: "cancelled";
    }
  | {
      readonly status: "busy";
    }
  | {
      readonly status: "no-session";
    }
  | {
      readonly status: "session-changed";
    };

export type SessionListResult = SessionOperationResult<SessionListSnapshot>;

export type SessionRevocationResult =
  SessionOperationResult<SessionRevocationResponse>;

export type SessionLogoutAllResult = SessionOperationResult<LogoutAllResponse>;


export type CurrentSessionIssue =
  | "duplicate-session-id"
  | "missing-current-session"
  | "multiple-current-sessions"
  | "current-session-mismatch"
  | "inactive-current-session";

export type CurrentSessionIdentification =
  | {
      readonly status: "identified";

      readonly session: ManagedSession;
    }
  | {
      readonly status: "invalid";

      readonly reason: CurrentSessionIssue;
    };
