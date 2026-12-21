import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../../../../../src/lib/http/api-error";

import { createAuthStore } from "../../../../../src/features/core/auth/stores/auth.store";

import type { AuthLoginResponse } from "../../../../../src/features/core/auth/types/auth-state.types";

import type { UserSession } from "../../../../../src/features/core/auth/types";

import { createSessionManagementService } from "../../../../../src/features/core/auth/sessions/services/session-management.service";

import type { SessionListSnapshot } from "../../../../../src/features/core/auth/sessions/types/session-management.types";

const userId = "11111111-1111-4111-8111-111111111111";

const currentId = "22222222-2222-4222-8222-222222222222";

const otherId = "33333333-3333-4333-8333-333333333333";

const unknownId = "44444444-4444-4444-8444-444444444444";

const loginResponse: AuthLoginResponse = {
  accessToken: "header.payload.signature",

  tokenType: "Bearer",

  expiresIn: 900,

  user: {
    publicId: userId,

    fullName: "BizOS Test User",

    email: "login.test@bizos.local",

    avatarUrl: null,

    status: "ACTIVE",

    emailVerified: true,
  },

  session: {
    publicId: currentId,

    expiresAt: "2030-01-01T00:00:00Z",
  },
};

const currentSession: UserSession = {
  publicId: currentId,

  ipAddress: "127.0.0.1",

  userAgent: "Firefox",

  status: "ACTIVE",

  current: true,

  createdAt: "2026-12-21T06:00:00Z",

  lastActivityAt: "2026-12-21T06:30:00Z",

  expiresAt: "2030-01-01T00:00:00Z",
};

const otherSession: UserSession = {
  ...currentSession,

  publicId: otherId,

  userAgent: "Chrome",

  current: false,
};

const sessions = [currentSession, otherSession];

const snapshot: SessionListSnapshot = {
  identity: {
    userPublicId: userId,

    sessionPublicId: currentId,
  },

  sessions,
};

const revocationResponse = {
  publicId: otherId,

  revoked: true,

  current: false,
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
    getSessions: vi.fn(async () => sessions),

    revokeSession: vi.fn(async () => revocationResponse),
  };

  const service = createSessionManagementService(store, api);

  return {
    store,
    api,
    service,
  };
}

let context: ReturnType<typeof createContext>;

beforeEach(() => {
  context = createContext();
});

afterEach(() => {
  context.store.clearSession();
});

describe("session management service", () => {
  it("should load authenticated user sessions", async () => {
    const result = await context.service.loadSessions();

    expect(result).toEqual({
      status: "success",

      data: snapshot,
    });

    expect(context.api.getSessions).toHaveBeenCalledWith(
      loginResponse.accessToken,

      {
        signal: expect.any(AbortSignal),

        recoverUnauthorized: true,
      },
    );

    expect(context.service.isPending()).toBe(false);
  });

  it("should reject loading without a session", async () => {
    context.store.clearSession();

    expect(await context.service.loadSessions()).toEqual({
      status: "no-session",
    });

    expect(context.api.getSessions).not.toHaveBeenCalled();
  });

  it("should reject loading while refreshing", async () => {
    context.store.beginRefresh();

    expect(await context.service.loadSessions()).toEqual({
      status: "busy",
    });
  });

  it.each([
    [],

    [currentSession, currentSession],

    [
      {
        ...currentSession,

        publicId: unknownId,
      },
      otherSession,
    ],

    [
      currentSession,

      {
        ...otherSession,

        current: true,
      },
    ],

    [
      {
        ...currentSession,

        status: "EXPIRED" as const,
      },
      otherSession,
    ],
  ])("should reject inconsistent session list %#", async (...list) => {
    context.api.getSessions.mockResolvedValueOnce(list);

    expect(await context.service.loadSessions()).toMatchObject({
      status: "failed",

      error: {
        reason: "invalid-response",
      },
    });
  });

  it("should preserve list during same session refresh", async () => {
    const request = deferred<UserSession[]>();

    context.api.getSessions.mockReturnValueOnce(request.promise);

    const pending = context.service.loadSessions();

    const attempt = context.store.beginRefresh();

    if (!attempt) {
      throw new Error("Refresh did not start");
    }

    context.store.completeRefresh(attempt, {
      accessToken: "new.payload.signature",

      tokenType: "Bearer",

      expiresIn: 900,
    });

    request.resolve(sessions);

    expect(await pending).toMatchObject({
      status: "success",

      data: snapshot,
    });
  });

  it("should ignore response after logout", async () => {
    const request = deferred<UserSession[]>();

    context.api.getSessions.mockReturnValueOnce(request.promise);

    const pending = context.service.loadSessions();

    context.store.clearSession("logout");

    request.resolve(sessions);

    expect(await pending).toEqual({
      status: "session-changed",
    });
  });

  it("should prevent duplicate list requests", async () => {
    const request = deferred<UserSession[]>();

    context.api.getSessions.mockReturnValueOnce(request.promise);

    const pending = context.service.loadSessions();

    expect(await context.service.loadSessions()).toEqual({
      status: "busy",
    });

    expect(context.api.getSessions).toHaveBeenCalledTimes(1);

    request.resolve(sessions);

    await pending;
  });

  it("should cancel aborted list request", async () => {
    const controller = new AbortController();

    controller.abort();

    expect(
      await context.service.loadSessions({
        signal: controller.signal,
      }),
    ).toEqual({
      status: "cancelled",
    });

    expect(context.api.getSessions).not.toHaveBeenCalled();
  });

  it("should cancel pending list request", async () => {
    const controller = new AbortController();

    const request = deferred<UserSession[]>();

    context.api.getSessions.mockReturnValueOnce(request.promise);

    const pending = context.service.loadSessions({
      signal: controller.signal,
    });

    controller.abort();

    request.resolve(sessions);

    expect(await pending).toEqual({
      status: "cancelled",
    });
  });

  it("should normalize list network failure", async () => {
    context.api.getSessions.mockRejectedValueOnce(
      new ApiError({
        kind: "network",

        code: "NETWORK_ERROR",

        message: "Network error",
      }),
    );

    expect(await context.service.loadSessions()).toMatchObject({
      status: "failed",

      error: {
        reason: "network",
      },
    });

    expect(context.store.getState().status).toBe("authenticated");
  });

  it("should revoke another active session", async () => {
    expect(await context.service.revokeSession(snapshot, otherId)).toEqual({
      status: "success",

      data: revocationResponse,
    });

    expect(context.api.revokeSession).toHaveBeenCalledWith(
      otherId,

      loginResponse.accessToken,

      {
        signal: expect.any(AbortSignal),
      },
    );

    expect(context.store.getState().status).toBe("authenticated");
  });

  it("should reject revocation of current session", async () => {
    expect(
      await context.service.revokeSession(snapshot, currentId),
    ).toMatchObject({
      status: "failed",

      error: {
        reason: "current-session",
      },
    });

    expect(context.api.revokeSession).not.toHaveBeenCalled();
  });

  it("should reject unknown target session", async () => {
    expect(
      await context.service.revokeSession(snapshot, unknownId),
    ).toMatchObject({
      status: "failed",

      error: {
        reason: "not-found",
      },
    });

    expect(context.api.revokeSession).not.toHaveBeenCalled();
  });

  it("should reject inactive target session", async () => {
    const inactiveSnapshot: SessionListSnapshot = {
      ...snapshot,

      sessions: [
        currentSession,

        {
          ...otherSession,

          status: "REVOKED",
        },
      ],
    };

    expect(
      await context.service.revokeSession(
        inactiveSnapshot,

        otherId,
      ),
    ).toMatchObject({
      status: "failed",

      error: {
        reason: "invalid-session",
      },
    });
  });

  it("should reject snapshot from another session", async () => {
    expect(
      await context.service.revokeSession(
        {
          ...snapshot,

          identity: {
            userPublicId: userId,

            sessionPublicId: unknownId,
          },
        },

        otherId,
      ),
    ).toEqual({
      status: "session-changed",
    });

    expect(context.api.revokeSession).not.toHaveBeenCalled();
  });

  it.each([
    {
      ...revocationResponse,

      publicId: unknownId,
    },

    {
      ...revocationResponse,

      revoked: false,
    },

    {
      ...revocationResponse,

      current: true,
    },
  ])("should reject uncertain revocation response %#", async (response) => {
    context.api.revokeSession.mockResolvedValueOnce(response);

    expect(
      await context.service.revokeSession(
        snapshot,

        otherId,
      ),
    ).toMatchObject({
      status: "failed",

      error: {
        reason: "uncertain",
      },
    });
  });

  it("should not retry failed session revocation", async () => {
    context.api.revokeSession.mockRejectedValueOnce(
      new ApiError({
        kind: "network",

        code: "NETWORK_ERROR",

        message: "Network error",
      }),
    );

    expect(
      await context.service.revokeSession(
        snapshot,

        otherId,
      ),
    ).toMatchObject({
      status: "failed",

      error: {
        reason: "uncertain",
      },
    });

    expect(context.api.revokeSession).toHaveBeenCalledTimes(1);
  });

  it("should prevent concurrent session revocations", async () => {
    const request = deferred<typeof revocationResponse>();

    context.api.revokeSession.mockReturnValueOnce(request.promise);

    const pending = context.service.revokeSession(
      snapshot,

      otherId,
    );

    expect(
      await context.service.revokeSession(
        snapshot,

        otherId,
      ),
    ).toEqual({
      status: "busy",
    });

    request.resolve(revocationResponse);

    await pending;

    expect(context.api.revokeSession).toHaveBeenCalledTimes(1);
  });
});
