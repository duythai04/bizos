import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import { createAuthRefreshScheduler } from "../../../../src/features/core/auth/services/auth-refresh-scheduler";

import type { AuthRefreshResult } from "../../../../src/features/core/auth/services/auth-refresh.service";

import type { AuthLoginResponse } from "../../../../src/features/core/auth/types/auth-state.types";

const loginResponse: AuthLoginResponse = {
  accessToken: "header.payload.signature",

  tokenType: "Bearer",

  expiresIn: 900,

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

describe("Authentication Refresh Scheduler", () => {
  let store: ReturnType<typeof createAuthStore>;

  let scheduler: ReturnType<typeof createAuthRefreshScheduler>;

  const refreshMock = vi.fn<() => Promise<AuthRefreshResult>>();

  beforeEach(() => {
    vi.resetAllMocks();

    vi.useFakeTimers();

    vi.setSystemTime(new Date("2026-12-20T00:00:00Z"));

    store = createAuthStore();

    refreshMock.mockResolvedValue({
      status: "refreshed",
    });

    scheduler = createAuthRefreshScheduler(store, refreshMock);
  });

  afterEach(() => {
    scheduler.stop();

    store.clearSession();

    vi.useRealTimers();
  });

  it("should wait for authenticated session", () => {
    scheduler.start();

    vi.advanceTimersByTime(900_000);

    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("should refresh 60 seconds before expiration", () => {
    store.setAuthenticated(loginResponse);

    scheduler.start();

    vi.advanceTimersByTime(839_999);

    expect(refreshMock).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);

    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("should support short access token lifetime", () => {
    store.setAuthenticated({
      ...loginResponse,
      expiresIn: 10,
    });

    scheduler.start();

    vi.advanceTimersByTime(4_999);

    expect(refreshMock).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);

    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("should reschedule after new access token", () => {
    store.setAuthenticated(loginResponse);

    scheduler.start();

    vi.advanceTimersByTime(840_000);

    expect(refreshMock).toHaveBeenCalledTimes(1);

    store.setAuthenticated({
      ...loginResponse,

      accessToken: "new.token.signature",
    });

    vi.advanceTimersByTime(840_000);

    expect(refreshMock).toHaveBeenCalledTimes(2);
  });

  it("should cancel refresh after logout", () => {
    store.setAuthenticated(loginResponse);

    scheduler.start();

    store.clearSession("logout");

    vi.advanceTimersByTime(900_000);

    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("should not refresh during logout request", () => {
    store.setAuthenticated(loginResponse);

    scheduler.start();

    expect(store.beginLogout()).not.toBeNull();

    vi.advanceTimersByTime(840_000);

    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("should resume scheduling after failed logout", () => {
    store.setAuthenticated(loginResponse);

    scheduler.start();

    const attempt = store.beginLogout();

    if (!attempt) {
      throw new Error("Logout could not start");
    }

    vi.advanceTimersByTime(830_000);

    store.failLogout(attempt);

    vi.advanceTimersByTime(10_000);

    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("should prevent duplicate timers", () => {
    store.setAuthenticated(loginResponse);

    scheduler.start();
    scheduler.start();
    scheduler.start();

    vi.advanceTimersByTime(840_000);

    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("should stop scheduled refresh", () => {
    store.setAuthenticated(loginResponse);

    scheduler.start();

    scheduler.stop();

    vi.advanceTimersByTime(900_000);

    expect(refreshMock).not.toHaveBeenCalled();

    expect(scheduler.isRunning()).toBe(false);
  });

  it("should not retry temporary refresh failure automatically", async () => {
    store.setAuthenticated(loginResponse);

    refreshMock.mockImplementation(async () => {
      const attempt = store.beginRefresh();

      if (!attempt) {
        return {
          status: "ignored",
        };
      }

      store.failRefresh(attempt, "temporary");

      return {
        status: "temporary-failure",
        retryAfterSeconds: null,
      };
    });

    scheduler.start();

    await vi.advanceTimersByTimeAsync(900_000);

    expect(refreshMock).toHaveBeenCalledTimes(1);

    expect(store.getState().status).toBe("anonymous");
  });

  it("should not duplicate external refresh request", () => {
    store.setAuthenticated(loginResponse);

    scheduler.start();

    const attempt = store.beginRefresh();

    if (!attempt) {
      throw new Error("Refresh could not start");
    }

    vi.advanceTimersByTime(840_000);

    expect(refreshMock).not.toHaveBeenCalled();

    store.failRefresh(attempt, "temporary");

    vi.advanceTimersByTime(60_000);

    expect(refreshMock).not.toHaveBeenCalled();
  });
});
