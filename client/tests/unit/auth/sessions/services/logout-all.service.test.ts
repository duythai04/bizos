import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../../../../../src/lib/http/api-error";

import { createAuthStore } from "../../../../../src/features/core/auth/stores/auth.store";

import { createLogoutAllService } from "../../../../../src/features/core/auth/sessions/services/logout-all.service";

import type { AuthLoginResponse } from "../../../../../src/features/core/auth/types/auth-state.types";

const loginResponse: AuthLoginResponse = {
  accessToken: "header.payload.signature",

  tokenType: "Bearer",

  expiresIn: 900,

  user: {
    publicId: "11111111-1111-4111-8111-111111111111",

    fullName: "BizOS Test User",

    email: "login.test@bizos.local",

    avatarUrl: null,

    status: "ACTIVE",

    emailVerified: true,
  },

  session: {
    publicId: "22222222-2222-4222-8222-222222222222",

    expiresAt: "2030-01-01T00:00:00Z",
  },
};

function deferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((complete) => {
    resolve = complete;
  });

  return {
    promise,

    resolve,
  };
}

function createContext() {
  const store = createAuthStore();

  store.setAuthenticated(loginResponse);

  const api = {
    logoutAll: vi.fn(async () => ({
      revokedSessions: 3,
    })),
  };

  const isSessionOperationPending = vi.fn(() => false);

  const revalidateSession = vi.fn(async () => undefined);

  const service = createLogoutAllService(
    store,

    api,

    isSessionOperationPending,

    revalidateSession,
  );

  return {
    store,

    api,

    service,

    isSessionOperationPending,

    revalidateSession,
  };
}

let context: ReturnType<typeof createContext>;

beforeEach(() => {
  context = createContext();
});

afterEach(() => {
  context.store.clearSession();
});

describe("logout all service", () => {
  it("should logout all sessions successfully", async () => {
    expect(await context.service.logoutAll()).toEqual({
      status: "success",

      data: {
        revokedSessions: 3,
      },
    });

    expect(context.store.getState()).toEqual({
      status: "anonymous",

      session: null,

      reason: "logout-all",
    });

    expect(context.api.logoutAll).toHaveBeenCalledWith(
      loginResponse.accessToken,

      {
        signal: expect.any(AbortSignal),
      },
    );
  });

  it("should reject logout all without session", async () => {
    context.store.clearSession();

    expect(await context.service.logoutAll()).toEqual({
      status: "no-session",
    });

    expect(context.api.logoutAll).not.toHaveBeenCalled();
  });

  it("should reject logout all during refresh", async () => {
    context.store.beginRefresh();

    expect(await context.service.logoutAll()).toEqual({
      status: "busy",
    });
  });

  it("should reject logout all during session operation", async () => {
    context.isSessionOperationPending.mockReturnValue(true);

    expect(await context.service.logoutAll()).toEqual({
      status: "busy",
    });

    expect(context.api.logoutAll).not.toHaveBeenCalled();
  });

  it("should prevent duplicate logout all requests", async () => {
    const request = deferred<{
      revokedSessions: number;
    }>();

    context.api.logoutAll.mockReturnValueOnce(request.promise);

    const pending = context.service.logoutAll();

    expect(context.store.getState().status).toBe("logging-out");

    expect(await context.service.logoutAll()).toEqual({
      status: "busy",
    });

    request.resolve({
      revokedSessions: 3,
    });

    await pending;

    expect(context.api.logoutAll).toHaveBeenCalledTimes(1);
  });

  it("should revalidate zero revoked sessions", async () => {
    context.api.logoutAll.mockResolvedValueOnce({
      revokedSessions: 0,
    });

    expect(await context.service.logoutAll()).toMatchObject({
      status: "failed",

      error: {
        reason: "uncertain",
      },
    });

    expect(context.revalidateSession).toHaveBeenCalledTimes(1);
  });

  it("should revalidate uncertain network failure", async () => {
    context.api.logoutAll.mockRejectedValueOnce(
      new ApiError({
        kind: "network",

        code: "NETWORK_ERROR",

        message: "Network error",
      }),
    );

    expect(await context.service.logoutAll()).toMatchObject({
      status: "failed",

      error: {
        reason: "uncertain",
      },
    });

    expect(context.revalidateSession).toHaveBeenCalledTimes(1);

    expect(context.api.logoutAll).toHaveBeenCalledTimes(1);
  });

  it("should restore state after forbidden response", async () => {
    context.api.logoutAll.mockRejectedValueOnce(
      new ApiError({
        kind: "http",

        status: 403,

        code: "ACCESS_DENIED",

        message: "Forbidden",
      }),
    );

    expect(await context.service.logoutAll()).toMatchObject({
      status: "failed",

      error: {
        reason: "forbidden",
      },
    });

    expect(context.store.getState().status).toBe("authenticated");

    expect(context.revalidateSession).not.toHaveBeenCalled();
  });

  it("should revalidate unauthorized response", async () => {
    context.api.logoutAll.mockRejectedValueOnce(
      new ApiError({
        kind: "http",

        status: 401,

        code: "UNAUTHORIZED",

        message: "Unauthorized",
      }),
    );

    expect(await context.service.logoutAll()).toMatchObject({
      status: "failed",

      error: {
        reason: "unauthorized",
      },
    });

    expect(context.revalidateSession).toHaveBeenCalledTimes(1);
  });

  it("should preserve a newer login session", async () => {
    const request = deferred<{
      revokedSessions: number;
    }>();

    context.api.logoutAll.mockReturnValueOnce(request.promise);

    const pending = context.service.logoutAll();

    context.store.setAuthenticated({
      ...loginResponse,

      accessToken: "new.payload.signature",

      session: {
        ...loginResponse.session,

        publicId: "33333333-3333-4333-8333-333333333333",
      },
    });

    request.resolve({
      revokedSessions: 3,
    });

    expect(await pending).toEqual({
      status: "session-changed",
    });

    expect(context.store.getAccessToken()).toBe("new.payload.signature");
  });
});
