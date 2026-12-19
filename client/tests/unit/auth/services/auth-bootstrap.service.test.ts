import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../../../../src/lib/http/api-error";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import {
  createAuthBootstrap,
  type AuthBootstrapApi,
} from "../../../../src/features/core/auth/services/auth-bootstrap.service";

type RefreshResponse = Awaited<ReturnType<AuthBootstrapApi["refresh"]>>;

type CurrentUser = Awaited<ReturnType<AuthBootstrapApi["getCurrentUser"]>>;

type UserSession = Awaited<ReturnType<AuthBootstrapApi["getSessions"]>>[number];

const refreshResponse: RefreshResponse = {
  accessToken: "header.payload.signature",
  tokenType: "Bearer",
  expiresIn: 900,
  expiresAt: "2026-12-20T00:15:00Z",
};

const currentUser: CurrentUser = {
  publicId: "550e8400-e29b-41d4-a716-446655440000",

  fullName: "BizOS Test Owner",

  email: "login.test@bizos.local",

  avatarUrl: null,

  status: "ACTIVE",

  emailVerified: true,

  phoneNumber: null,

  createdAt: "2026-12-01T00:00:00Z",

  lastLoginAt: null,
};

const currentSession: UserSession = {
  publicId: "550e8400-e29b-41d4-a716-446655440001",

  ipAddress: "127.0.0.1",

  userAgent: "BizOS-Test",

  status: "ACTIVE",

  current: true,

  createdAt: "2026-12-19T00:00:00Z",

  lastActivityAt: "2026-12-20T00:00:00Z",

  expiresAt: "2030-01-01T00:00:00Z",
};

function createApiError(status: number, code: string): ApiError {
  return new ApiError({
    kind: "http",
    status,
    code,
    message: "Test API error",
  });
}

describe("Authentication Bootstrap Service", () => {
  const apiMock = {
    refresh: vi.fn<AuthBootstrapApi["refresh"]>(),

    getCurrentUser: vi.fn<AuthBootstrapApi["getCurrentUser"]>(),

    getSessions: vi.fn<AuthBootstrapApi["getSessions"]>(),
  };

  let store: ReturnType<typeof createAuthStore>;

  let service: ReturnType<typeof createAuthBootstrap>;

  beforeEach(() => {
    vi.resetAllMocks();

    vi.useFakeTimers();

    vi.setSystemTime(new Date("2026-12-20T00:00:00Z"));

    store = createAuthStore();

    service = createAuthBootstrap(store, apiMock);

    apiMock.refresh.mockResolvedValue(refreshResponse);

    apiMock.getCurrentUser.mockResolvedValue(currentUser);

    apiMock.getSessions.mockResolvedValue([currentSession]);
  });

  afterEach(() => {
    store.clearSession();

    vi.useRealTimers();
  });

  it("should restore authenticated session", async () => {
    const result = await service.bootstrap();

    expect(result).toBe("authenticated");

    expect(store.getState().status).toBe("authenticated");

    expect(store.getAccessToken()).toBe(refreshResponse.accessToken);

    expect(store.getSession()?.response.user.email).toBe(currentUser.email);

    expect(store.getSession()?.response.session.publicId).toBe(
      currentSession.publicId,
    );

    expect(apiMock.getCurrentUser).toHaveBeenCalledWith(
      refreshResponse.accessToken,
    );

    expect(apiMock.getSessions).toHaveBeenCalledWith(
      refreshResponse.accessToken,
    );
  });

  it("should handle missing refresh token", async () => {
    apiMock.refresh.mockRejectedValue(
      createApiError(401, "INVALID_REFRESH_TOKEN"),
    );

    expect(await service.bootstrap()).toBe("anonymous");

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "no-session",
    });

    expect(apiMock.getCurrentUser).not.toHaveBeenCalled();

    expect(apiMock.getSessions).not.toHaveBeenCalled();
  });

  it("should handle unavailable backend", async () => {
    apiMock.refresh.mockRejectedValue(
      createApiError(503, "SERVICE_UNAVAILABLE"),
    );

    expect(await service.bootstrap()).toBe("unavailable");

    expect(store.getState().status).toBe("unavailable");
  });

  it("should not treat csrf error as anonymous", async () => {
    apiMock.refresh.mockRejectedValue(
      createApiError(403, "INVALID_CSRF_TOKEN"),
    );

    expect(await service.bootstrap()).toBe("unavailable");

    expect(store.getState().status).toBe("unavailable");
  });

  it("should reject missing current session", async () => {
    apiMock.getSessions.mockResolvedValue([]);

    expect(await service.bootstrap()).toBe("unavailable");

    expect(store.getAccessToken()).toBeNull();
  });

  it("should reject multiple current sessions", async () => {
    apiMock.getSessions.mockResolvedValue([
      currentSession,

      {
        ...currentSession,

        publicId: "550e8400-e29b-41d4-a716-446655440002",
      },
    ]);

    expect(await service.bootstrap()).toBe("unavailable");
  });

  it("should reject revoked current session", async () => {
    apiMock.getSessions.mockResolvedValue([
      {
        ...currentSession,
        status: "REVOKED",
      },
    ]);

    expect(await service.bootstrap()).toBe("unavailable");
  });

  it("should handle unauthorized current user", async () => {
    apiMock.getCurrentUser.mockRejectedValue(
      createApiError(401, "UNAUTHORIZED"),
    );

    expect(await service.bootstrap()).toBe("anonymous");

    expect(store.getAccessToken()).toBeNull();
  });

  it("should deduplicate concurrent bootstrap requests", async () => {
    const first = service.bootstrap();

    const second = service.bootstrap();

    const third = service.bootstrap();

    expect(first).toBe(second);

    expect(second).toBe(third);

    const results = await Promise.all([first, second, third]);

    expect(results).toEqual([
      "authenticated",
      "authenticated",
      "authenticated",
    ]);

    expect(apiMock.refresh).toHaveBeenCalledTimes(1);
  });

  it("should ignore stale refresh response after logout", async () => {
    let resolveRefresh!: (response: RefreshResponse) => void;

    apiMock.refresh.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const pending = service.bootstrap();

    store.clearSession("logout");

    resolveRefresh(refreshResponse);

    expect(await pending).toBe("ignored");

    expect(store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "logout",
    });

    expect(apiMock.getCurrentUser).not.toHaveBeenCalled();
  });

  it("should ignore stale session response after new login", async () => {
    let resolveSessions!: (sessions: UserSession[]) => void;

    apiMock.getSessions.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSessions = resolve;
        }),
    );

    const pending = service.bootstrap();

    await Promise.resolve();

    expect(apiMock.getSessions).toHaveBeenCalledTimes(1);

    store.setAuthenticated({
      accessToken: "new.token.signature",
      tokenType: "Bearer",
      expiresIn: 900,

      user: currentUser,

      session: {
        publicId: currentSession.publicId,
        expiresAt: currentSession.expiresAt,
      },
    });

    resolveSessions([currentSession]);

    expect(await pending).toBe("ignored");

    expect(store.getAccessToken()).toBe("new.token.signature");
  });

  it("should allow bootstrap retry after failure", async () => {
    apiMock.refresh.mockRejectedValueOnce(
      createApiError(503, "SERVICE_UNAVAILABLE"),
    );

    expect(await service.bootstrap()).toBe("unavailable");

    expect(await service.bootstrap()).toBe("authenticated");

    expect(apiMock.refresh).toHaveBeenCalledTimes(2);
  });

  it("should ignore bootstrap after authentication", async () => {
    expect(await service.bootstrap()).toBe("authenticated");

    expect(await service.bootstrap()).toBe("ignored");

    expect(apiMock.refresh).toHaveBeenCalledTimes(1);
  });

  it("should reject suspended user", async () => {
    apiMock.getCurrentUser.mockResolvedValue({
      ...currentUser,
      status: "SUSPENDED",
    });

    expect(await service.bootstrap()).toBe("unavailable");

    expect(store.getAccessToken()).toBeNull();
  });
});
