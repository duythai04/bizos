import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../../../../src/lib/http/api-error";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import {
  createAuthRefresh,
  type AuthRefreshApi,
} from "../../../../src/features/core/auth/services/auth-refresh.service";

import type {
  AuthLoginResponse,
  AuthRefreshResponse,
} from "../../../../src/features/core/auth/types/auth-state.types";

const oldAccessToken = "old.token.signature";

const newAccessToken = "new.token.signature";

const loginResponse: AuthLoginResponse = {
  accessToken: oldAccessToken,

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

const refreshResponse: AuthRefreshResponse = {
  accessToken: newAccessToken,

  tokenType: "Bearer",

  expiresIn: 900,

  expiresAt: "2026-12-20T00:15:00Z",
};

function createApiError(status: number, code: string): ApiError {
  return new ApiError({
    kind: "http",
    status,
    code,
    message: "Test API error",
  });
}

describe("Authentication Refresh Service", () => {
  const apiMock = {
    refresh: vi.fn<AuthRefreshApi["refresh"]>(),

    getCurrentUser: vi.fn<AuthRefreshApi["getCurrentUser"]>(),

    getSessions: vi.fn<AuthRefreshApi["getSessions"]>(),
  };

  it("should reject refresh for different user", async () => {
    apiMock.getCurrentUser.mockResolvedValue({
      ...loginResponse.user,

      publicId: "550e8400-e29b-41d4-a716-446655440099",

      phoneNumber: null,

      createdAt: "2026-12-01T00:00:00Z",

      lastLoginAt: null,
    });

    expect(await service.refresh()).toEqual({
      status: "invalid-session",
    });

    expect(store.getAccessToken()).toBeNull();
  });

  it("should reject refresh for different session", async () => {
    apiMock.getSessions.mockResolvedValue([
      {
        ...loginResponse.session,

        publicId: "550e8400-e29b-41d4-a716-446655440098",

        ipAddress: null,

        userAgent: null,

        status: "ACTIVE",

        current: true,

        createdAt: "2026-12-19T00:00:00Z",

        lastActivityAt: "2026-12-20T00:00:00Z",
      },
    ]);

    expect(await service.refresh()).toEqual({
      status: "invalid-session",
    });

    expect(store.getSession()).toBeNull();
  });

  let store: ReturnType<typeof createAuthStore>;

  let service: ReturnType<typeof createAuthRefresh>;

  beforeEach(() => {
    vi.resetAllMocks();

    vi.useFakeTimers();

    vi.setSystemTime(new Date("2026-12-20T00:00:00Z"));

    store = createAuthStore();

    service = createAuthRefresh(store, apiMock);

    store.setAuthenticated(loginResponse);

    apiMock.refresh.mockResolvedValue(refreshResponse);

    apiMock.getCurrentUser.mockResolvedValue({
      ...loginResponse.user,

      phoneNumber: null,

      createdAt: "2026-12-01T00:00:00Z",

      lastLoginAt: null,
    });

    apiMock.getSessions.mockResolvedValue([
      {
        ...loginResponse.session,

        ipAddress: "127.0.0.1",

        userAgent: "BizOS-Test",

        status: "ACTIVE",

        current: true,

        createdAt: "2026-12-19T00:00:00Z",

        lastActivityAt: "2026-12-20T00:00:00Z",
      },
    ]);
  });

  afterEach(() => {
    store.clearSession();

    vi.useRealTimers();
  });

  it("should refresh access token successfully", async () => {
    expect(await service.refresh()).toEqual({
      status: "refreshed",
    });

    expect(store.getAccessToken()).toBe(newAccessToken);

    expect(store.getState().status).toBe("authenticated");
  });

  it("should preserve user and session information", async () => {
    await service.refresh();

    const session = store.getSession();

    expect(session?.response.user).toEqual(loginResponse.user);

    expect(session?.response.session).toEqual(loginResponse.session);
  });

  it("should ignore refresh without authentication", async () => {
    store.clearSession();

    expect(await service.refresh()).toEqual({
      status: "ignored",
    });

    expect(apiMock.refresh).not.toHaveBeenCalled();
  });

  it("should deduplicate concurrent refresh requests", async () => {
    const first = service.refresh();

    const second = service.refresh();

    const third = service.refresh();

    expect(first).toBe(second);

    expect(second).toBe(third);

    await Promise.all([first, second, third]);

    expect(apiMock.refresh).toHaveBeenCalledTimes(1);
  });

  it("should expose refreshing state", async () => {
    let resolveRefresh!: (response: AuthRefreshResponse) => void;

    apiMock.refresh.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const pending = service.refresh();

    expect(store.getState().status).toBe("refreshing");

    expect(service.isRefreshing()).toBe(true);

    expect(store.getAccessToken()).toBe(oldAccessToken);

    resolveRefresh(refreshResponse);

    await pending;

    expect(service.isRefreshing()).toBe(false);
  });

  it("should not return expired access token during refresh", async () => {
    store.setAuthenticated({
      ...loginResponse,
      expiresIn: 1,
    });

    let resolveRefresh!: (response: AuthRefreshResponse) => void;

    apiMock.refresh.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const pending = service.refresh();

    vi.advanceTimersByTime(1000);

    expect(store.getAccessToken()).toBeNull();

    expect(store.getState().status).toBe("refreshing");

    resolveRefresh(refreshResponse);

    expect(await pending).toEqual({
      status: "refreshed",
    });

    expect(store.getAccessToken()).toBe(newAccessToken);
  });

  it("should clear session after invalid refresh token", async () => {
    apiMock.refresh.mockRejectedValue(
      createApiError(401, "INVALID_REFRESH_TOKEN"),
    );

    expect(await service.refresh()).toEqual({
      status: "invalid-session",
    });

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "no-session",
    });

    expect(store.getAccessToken()).toBeNull();
  });

  it("should preserve valid token after service unavailable", async () => {
    apiMock.refresh.mockRejectedValue(
      createApiError(503, "SERVICE_UNAVAILABLE"),
    );

    expect(await service.refresh()).toEqual({
      status: "temporary-failure",
      retryAfterSeconds: null,
    });

    expect(store.getState().status).toBe("authenticated");

    expect(store.getAccessToken()).toBe(oldAccessToken);
  });

  it("should not automatically retry csrf failure", async () => {
    apiMock.refresh.mockRejectedValue(
      createApiError(403, "INVALID_CSRF_TOKEN"),
    );

    expect(await service.refresh()).toEqual({
      status: "temporary-failure",
      retryAfterSeconds: null,
    });

    expect(apiMock.refresh).toHaveBeenCalledTimes(1);

    expect(store.getAccessToken()).toBe(oldAccessToken);
  });

  it("should not automatically retry unknown request failure", async () => {
    apiMock.refresh.mockRejectedValue(new Error("Network request failed"));

    expect(await service.refresh()).toEqual({
      status: "temporary-failure",
      retryAfterSeconds: null,
    });

    expect(apiMock.refresh).toHaveBeenCalledTimes(1);
  });

  it("should handle refresh rate limiting", async () => {
    apiMock.refresh.mockRejectedValue(
      createApiError(429, "RATE_LIMIT_EXCEEDED"),
    );

    expect(await service.refresh()).toEqual({
      status: "temporary-failure",
      retryAfterSeconds: 60,
    });
  });

  it("should clear expired session after temporary failure", async () => {
    store.setAuthenticated({
      ...loginResponse,
      expiresIn: 1,
    });

    let rejectRefresh!: (error: unknown) => void;

    apiMock.refresh.mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectRefresh = reject;
        }),
    );

    const pending = service.refresh();

    vi.advanceTimersByTime(1000);

    rejectRefresh(new Error("Network request failed"));

    expect(await pending).toEqual({
      status: "temporary-failure",
      retryAfterSeconds: null,
    });

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "expired",
    });
  });

  it("should ignore stale refresh after logout", async () => {
    let resolveRefresh!: (response: AuthRefreshResponse) => void;

    apiMock.refresh.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const pending = service.refresh();

    store.clearSession("logout");

    resolveRefresh(refreshResponse);

    expect(await pending).toEqual({
      status: "ignored",
    });

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "logout",
    });
  });

  it("should not overwrite newer login session", async () => {
    let resolveRefresh!: (response: AuthRefreshResponse) => void;

    apiMock.refresh.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const pending = service.refresh();

    store.setAuthenticated({
      ...loginResponse,

      accessToken: "latest.login.signature",
    });

    resolveRefresh(refreshResponse);

    expect(await pending).toEqual({
      status: "ignored",
    });

    expect(store.getAccessToken()).toBe("latest.login.signature");
  });
});
