import { describe, expectTypeOf, it } from "vitest";

import type {
  UserSession,
  SessionRevocationResponse,
  LogoutAllResponse,
} from "../../../../../src/features/core/auth/types";

import type {
  SessionIdentity,
  ManagedSession,
  SessionListSnapshot,
  SessionManagementError,
  SessionManagementErrorReason,
  SessionListState,
  SessionMutationState,
  SessionOperationResult,
  SessionListResult,
  SessionRevocationResult,
  SessionLogoutAllResult,
} from "../../../../../src/features/core/auth/sessions";

describe("session management types", () => {
  it("should identify account and current session", () => {
    expectTypeOf<SessionIdentity>().toEqualTypeOf<{
      readonly userPublicId: string;

      readonly sessionPublicId: string;
    }>();
  });

  it("should reuse existing user session contract", () => {
    expectTypeOf<ManagedSession>().toEqualTypeOf<Readonly<UserSession>>();
  });

  it("should expose readonly session list", () => {
    expectTypeOf<SessionListSnapshot["sessions"]>().toEqualTypeOf<
      readonly ManagedSession[]
    >();
  });

  it("should associate list with session identity", () => {
    expectTypeOf<
      SessionListSnapshot["identity"]
    >().toEqualTypeOf<SessionIdentity>();
  });

  it("should define supported session list statuses", () => {
    expectTypeOf<SessionListState["status"]>().toEqualTypeOf<
      "idle" | "loading" | "success" | "error"
    >();
  });

  it("should expose snapshot only for successful list state", () => {
    type SuccessState = Extract<SessionListState, { status: "success" }>;

    expectTypeOf<
      SuccessState["snapshot"]
    >().toEqualTypeOf<SessionListSnapshot>();

    expectTypeOf<SuccessState>().toEqualTypeOf<{
      readonly status: "success";

      readonly snapshot: SessionListSnapshot;
    }>();
  });

  it("should expose identity while loading sessions", () => {
    type LoadingState = Extract<SessionListState, { status: "loading" }>;

    expectTypeOf<LoadingState["identity"]>().toEqualTypeOf<SessionIdentity>();
  });

  it("should expose typed session list error", () => {
    type ErrorState = Extract<SessionListState, { status: "error" }>;

    expectTypeOf<ErrorState["error"]>().toEqualTypeOf<SessionManagementError>();
  });

  it("should define supported mutation statuses", () => {
    expectTypeOf<SessionMutationState["status"]>().toEqualTypeOf<
      "idle" | "revoking" | "logging-out-all"
    >();
  });

  it("should identify target session during revocation", () => {
    type RevokingState = Extract<SessionMutationState, { status: "revoking" }>;

    expectTypeOf<RevokingState["targetPublicId"]>().toEqualTypeOf<string>();
  });

  it("should preserve identity during logout all", () => {
    type LoggingOutAllState = Extract<
      SessionMutationState,
      { status: "logging-out-all" }
    >;

    expectTypeOf<
      LoggingOutAllState["identity"]
    >().toEqualTypeOf<SessionIdentity>();
  });

  it("should define supported operation outcomes", () => {
    expectTypeOf<SessionOperationResult<unknown>["status"]>().toEqualTypeOf<
      | "success"
      | "failed"
      | "cancelled"
      | "busy"
      | "no-session"
      | "session-changed"
    >();
  });

  it("should return typed data for successful operations", () => {
    type SuccessResult = Extract<
      SessionOperationResult<string>,
      { status: "success" }
    >;

    expectTypeOf<SuccessResult["data"]>().toEqualTypeOf<string>();
  });

  it("should return typed error for failed operations", () => {
    type FailedResult = Extract<
      SessionOperationResult<unknown>,
      { status: "failed" }
    >;

    expectTypeOf<
      FailedResult["error"]
    >().toEqualTypeOf<SessionManagementError>();
  });

  it("should use existing session list snapshot", () => {
    expectTypeOf<SessionListResult>().toEqualTypeOf<
      SessionOperationResult<SessionListSnapshot>
    >();
  });

  it("should reuse session revocation response", () => {
    expectTypeOf<SessionRevocationResult>().toEqualTypeOf<
      SessionOperationResult<SessionRevocationResponse>
    >();
  });

  it("should reuse logout all response", () => {
    expectTypeOf<SessionLogoutAllResult>().toEqualTypeOf<
      SessionOperationResult<LogoutAllResponse>
    >();
  });

  it("should expose normalized error information", () => {
    expectTypeOf<
      SessionManagementError["reason"]
    >().toEqualTypeOf<SessionManagementErrorReason>();

    expectTypeOf<SessionManagementError["message"]>().toEqualTypeOf<string>();

    expectTypeOf<SessionManagementError["retryAfterSeconds"]>().toEqualTypeOf<
      number | null
    >();
  });
});
