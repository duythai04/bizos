import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import {
  selectAuthUser,
  selectAuthStatus,
  selectAuthSessionInfo,
  selectIsAuthenticated,
} from "../../../../src/features/core/auth/stores/auth.selectors";

import type { AuthLoginResponse } from "../../../../src/features/core/auth/types/auth-state.types";

function createResponse(
  token = "header.payload.signature",
  expiresIn = 900,
): AuthLoginResponse {
  return {
    accessToken: token,

    tokenType: "Bearer",

    expiresIn,

    user: {
      publicId: "550e8400-e29b-41d4-a716-446655440000",

      fullName: "BizOS Test Owner",

      email: "login.test@bizos.local",

      avatarUrl: null,

      status: "ACTIVE",

      emailVerified: true,
    },

    session: {
      publicId: "550e8400-e29b-41d4-a716-446655440001",

      expiresAt: "2030-01-01T00:00:00Z",
    },
  };
}

describe("Authentication Store", () => {
  let store: ReturnType<typeof createAuthStore>;

  beforeEach(() => {
    vi.useFakeTimers();

    vi.setSystemTime(new Date("2026-12-20T00:00:00Z"));

    store = createAuthStore();
  });

  afterEach(() => {
    store.clearSession();

    vi.useRealTimers();
  });

  function requireBootstrap() {
    const attempt = store.beginBootstrap();

    if (!attempt) {
      throw new Error("Bootstrap could not start");
    }

    return attempt;
  }

  it("should initialize with idle state", () => {
    expect(store.getState()).toEqual({
      status: "idle",
      session: null,
    });

    expect(store.getAccessToken()).toBeNull();
  });

  it("should authenticate with login response", () => {
    const response = createResponse();

    store.setAuthenticated(response);

    expect(selectAuthStatus(store.getState())).toBe("authenticated");

    expect(selectIsAuthenticated(store.getState())).toBe(true);

    expect(selectAuthUser(store.getState())?.email).toBe(
      "login.test@bizos.local",
    );

    expect(selectAuthSessionInfo(store.getState())?.publicId).toBe(
      response.session.publicId,
    );
  });

  it("should preserve session snapshot identity", () => {
    store.setAuthenticated(createResponse());

    expect(store.getSession()).toBe(store.getSession());
  });

  it("should return current access token", () => {
    store.setAuthenticated(createResponse());

    expect(store.getAccessToken()).toBe("header.payload.signature");
  });

  it("should notify subscribed listeners", () => {
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);

    store.setAuthenticated(createResponse());

    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();

    store.clearSession();

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("should clear session after logout", () => {
    store.setAuthenticated(createResponse());

    store.clearSession("logout");

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "logout",
    });

    expect(store.getAccessToken()).toBeNull();
  });

  it("should clear session after password reset", () => {
    store.setAuthenticated(createResponse());

    store.clearSession("password-reset");

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "password-reset",
    });
  });

  it("should expire authentication automatically", () => {
    store.setAuthenticated(createResponse("header.payload.signature", 1));

    vi.advanceTimersByTime(1000);

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "expired",
    });

    expect(store.getAccessToken()).toBeNull();
  });

  it("should not expire newer login session", () => {
    store.setAuthenticated(createResponse("old.token.signature", 1));

    store.setAuthenticated(createResponse("new.token.signature", 900));

    vi.advanceTimersByTime(1000);

    expect(store.getAccessToken()).toBe("new.token.signature");
  });

  it("should reject invalid token expiration", () => {
    expect(() => {
      store.setAuthenticated(createResponse("header.payload.signature", 0));
    }).toThrow("Invalid access token expiration");
  });

  it("should begin session bootstrap", () => {
    const attempt = requireBootstrap();

    expect(store.getState()).toBe(attempt);

    expect(store.getState().status).toBe("bootstrapping");
  });

  it("should prevent duplicate bootstrap", () => {
    requireBootstrap();

    expect(store.beginBootstrap()).toBeNull();
  });

  it("should complete successful bootstrap", () => {
    const attempt = requireBootstrap();

    const completed = store.completeBootstrap(attempt, createResponse());

    expect(completed).toBe(true);

    expect(store.getState().status).toBe("authenticated");
  });

  it("should handle bootstrap without session", () => {
    const attempt = requireBootstrap();

    store.failBootstrap(attempt, "anonymous");

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "no-session",
    });
  });

  it("should allow bootstrap retry after unavailable response", () => {
    const attempt = requireBootstrap();

    store.failBootstrap(attempt, "unavailable");

    expect(store.getState().status).toBe("unavailable");

    expect(store.beginBootstrap()).not.toBeNull();
  });

  it("should reject stale bootstrap response after login", () => {
    const attempt = requireBootstrap();

    store.setAuthenticated(createResponse("new.token.signature"));

    const completed = store.completeBootstrap(
      attempt,
      createResponse("old.token.signature"),
    );

    expect(completed).toBe(false);

    expect(store.getAccessToken()).toBe("new.token.signature");
  });

  it("should reject stale bootstrap failure after logout", () => {
    const attempt = requireBootstrap();

    store.clearSession("logout");

    const updated = store.failBootstrap(attempt, "unavailable");

    expect(updated).toBe(false);

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "logout",
    });
  });
});
