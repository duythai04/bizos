import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import { createAuthRecovery } from "../../../../src/features/core/auth/services/auth-recovery.service";

import type { AuthLoginResponse } from "../../../../src/features/core/auth/types/auth-state.types";

import type { AuthRefreshResult } from "../../../../src/features/core/auth/services/auth-refresh.service";

const oldToken = "header.old.signature";

const newToken = "header.new.signature";

const loginResponse: AuthLoginResponse = {
  accessToken: oldToken,
  tokenType: "Bearer",
  expiresIn: 900,

  user: {
    publicId: "11111111-1111-4111-8111-111111111111",
    fullName: "BizOS Test User",
    email: "test@bizos.local",
    avatarUrl: null,
    status: "ACTIVE",
    emailVerified: true,
  },

  session: {
    publicId: "22222222-2222-4222-8222-222222222222",
    expiresAt: "2030-01-01T00:00:00Z",
  },
};

describe("authentication recovery service", () => {
  let store: ReturnType<typeof createAuthStore>;

  beforeEach(() => {
    store = createAuthStore();

    store.setAuthenticated(loginResponse);
  });

  afterEach(() => {
    store.clearSession();
  });

  function createRecovery() {
    const refresh = vi.fn(async (): Promise<AuthRefreshResult> => {
      const attempt = store.beginRefresh();

      if (!attempt) {
        return { status: "ignored" };
      }

      store.completeRefresh(attempt, {
        accessToken: newToken,
        tokenType: "Bearer",
        expiresIn: 900,
      });

      return { status: "refreshed" };
    });

    return {
      refresh,
      recovery: createAuthRecovery(store, refresh),
    };
  }

  it("should recover an authenticated request", async () => {
    const { recovery, refresh } = createRecovery();

    const attempt = recovery.capture({
      url: "/users/me",
      accessToken: oldToken,
    });

    expect(attempt).not.toBeNull();

    expect(await attempt?.recover()).toBe(newToken);

    expect(attempt?.canRetry(newToken)).toBe(true);

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("should allow recovery for sessions endpoint", async () => {
    const { recovery } = createRecovery();

    const attempt = recovery.capture({
      url: "/auth/sessions",
      accessToken: oldToken,
    });

    expect(await attempt?.recover()).toBe(newToken);
  });

  it.each([
    "/auth/login",
    "/auth/refresh",
    "/auth/logout",
    "/auth/reset-password",
    "/health",
  ])("should exclude %s", (url) => {
    const { recovery, refresh } = createRecovery();

    expect(
      recovery.capture({
        url,
        accessToken: oldToken,
      }),
    ).toBeNull();

    expect(refresh).not.toHaveBeenCalled();
  });

  it("should reject an unrelated access token", () => {
    const { recovery, refresh } = createRecovery();

    expect(
      recovery.capture({
        url: "/users/me",
        accessToken: "header.unrelated.signature",
      }),
    ).toBeNull();

    expect(refresh).not.toHaveBeenCalled();
  });

  it("should reject anonymous authentication state", () => {
    const { recovery, refresh } = createRecovery();

    store.clearSession("logout");

    expect(
      recovery.capture({
        url: "/users/me",
        accessToken: oldToken,
      }),
    ).toBeNull();

    expect(refresh).not.toHaveBeenCalled();
  });

  it("should reuse a token refreshed by another request", async () => {
    const { recovery, refresh } = createRecovery();

    const attempt = recovery.capture({
      url: "/users/me",
      accessToken: oldToken,
    });

    store.setAuthenticated({
      ...loginResponse,
      accessToken: newToken,
    });

    expect(await attempt?.recover()).toBe(newToken);

    expect(refresh).not.toHaveBeenCalled();
  });

  it("should not recover after logout", async () => {
    const { recovery, refresh } = createRecovery();

    const attempt = recovery.capture({
      url: "/users/me",
      accessToken: oldToken,
    });

    store.clearSession("logout");

    expect(await attempt?.recover()).toBeNull();

    expect(refresh).not.toHaveBeenCalled();
  });

  it("should reject a different session", async () => {
    const { recovery, refresh } = createRecovery();

    const attempt = recovery.capture({
      url: "/users/me",
      accessToken: oldToken,
    });

    store.setAuthenticated({
      ...loginResponse,

      accessToken: newToken,

      session: {
        ...loginResponse.session,

        publicId: "33333333-3333-4333-8333-333333333333",
      },
    });

    expect(await attempt?.recover()).toBeNull();

    expect(refresh).not.toHaveBeenCalled();
  });

  it("should not repeatedly refresh a rejected session", async () => {
    const refresh = vi.fn(
      async (): Promise<AuthRefreshResult> => ({
        status: "temporary-failure",

        retryAfterSeconds: null,
      }),
    );

    const recovery = createAuthRecovery(store, refresh);

    const first = recovery.capture({
      url: "/users/me",
      accessToken: oldToken,
    });

    const second = recovery.capture({
      url: "/auth/sessions",
      accessToken: oldToken,
    });

    expect(await first?.recover()).toBeNull();

    expect(await second?.recover()).toBeNull();

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("should reject retry after session is cleared", async () => {
    const { recovery } = createRecovery();

    const attempt = recovery.capture({
      url: "/users/me",
      accessToken: oldToken,
    });

    expect(await attempt?.recover()).toBe(newToken);

    store.clearSession("logout");

    expect(attempt?.canRetry(newToken)).toBe(false);
  });
});
