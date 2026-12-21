// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";

import { authStore } from "../../../../../src/features/core/auth/stores/auth.store";

import type { AuthLoginResponse } from "../../../../../src/features/core/auth/types/auth-state.types";

import { useSessions } from "../../../../../src/features/core/auth/sessions/hooks/useSessions";

import { useRevokeSession } from "../../../../../src/features/core/auth/sessions/hooks/useRevokeSession";

import type {
  SessionListResult,
  SessionListSnapshot,
  SessionManagementError,
  SessionRevocationResult,
} from "../../../../../src/features/core/auth/sessions/types/session-management.types";

const userId = "11111111-1111-4111-8111-111111111111";

const currentId = "22222222-2222-4222-8222-222222222222";

const otherId = "33333333-3333-4333-8333-333333333333";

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

const snapshot: SessionListSnapshot = {
  identity: {
    userPublicId: userId,

    sessionPublicId: currentId,
  },

  sessions: [
    {
      publicId: currentId,

      ipAddress: "127.0.0.1",

      userAgent: "Firefox",

      status: "ACTIVE",

      current: true,

      createdAt: "2026-12-21T06:00:00Z",

      lastActivityAt: "2026-12-21T06:30:00Z",

      expiresAt: "2030-01-01T00:00:00Z",
    },

    {
      publicId: otherId,

      ipAddress: "127.0.0.1",

      userAgent: "Chrome",

      status: "ACTIVE",

      current: false,

      createdAt: "2026-12-21T06:00:00Z",

      lastActivityAt: "2026-12-21T06:30:00Z",

      expiresAt: "2030-01-01T00:00:00Z",
    },
  ],
};

const sessionError: SessionManagementError = {
  reason: "network",

  message: "Không thể kết nối đến BizOS.",

  retryAfterSeconds: null,
};

const listSuccess: SessionListResult = {
  status: "success",

  data: snapshot,
};

const revokeSuccess: SessionRevocationResult = {
  status: "success",

  data: {
    publicId: otherId,

    revoked: true,

    current: false,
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

function createMockService() {
  return {
    loadSessions: vi
      .fn<(options?: { signal?: AbortSignal }) => Promise<SessionListResult>>()
      .mockResolvedValue(listSuccess),

    revokeSession: vi
      .fn<
        (
          snapshot: SessionListSnapshot,

          publicId: string,

          options?: {
            signal?: AbortSignal;
          },
        ) => Promise<SessionRevocationResult>
      >()
      .mockResolvedValue(revokeSuccess),

    isPending: vi.fn(() => false),
  };
}

let service: ReturnType<typeof createMockService>;

beforeEach(() => {
  authStore.setAuthenticated(loginResponse);

  service = createMockService();
});

afterEach(() => {
  cleanup();

  authStore.clearSession();
});

describe("useSessions", () => {
  it("should automatically load sessions", async () => {
    const { result } = renderHook(() => useSessions(service));

    await waitFor(() => {
      expect(result.current.state.status).toBe("success");
    });

    expect(result.current.sessions).toEqual(snapshot.sessions);

    expect(service.loadSessions).toHaveBeenCalledTimes(1);
  });

  it("should not load sessions for anonymous user", async () => {
    authStore.clearSession();

    const { result } = renderHook(() => useSessions(service));

    await act(async () => {});

    expect(result.current.state.status).toBe("idle");

    expect(service.loadSessions).not.toHaveBeenCalled();
  });

  it("should reload sessions manually", async () => {
    const { result } = renderHook(() => useSessions(service));

    await waitFor(() => {
      expect(result.current.state.status).toBe("success");
    });

    await act(async () => {
      await result.current.reload();
    });

    expect(service.loadSessions).toHaveBeenCalledTimes(2);
  });

  it("should expose load error and support retry", async () => {
    service.loadSessions.mockResolvedValueOnce({
      status: "failed",

      error: sessionError,
    });

    const { result } = renderHook(() => useSessions(service));

    await waitFor(() => {
      expect(result.current.state.status).toBe("error");
    });

    expect(result.current.error).toEqual(sessionError);

    await act(async () => {
      await result.current.reload();
    });

    expect(result.current.state.status).toBe("success");

    expect(result.current.error).toBeNull();
  });

  it("should preserve sessions during token refresh", async () => {
    const { result } = renderHook(() => useSessions(service));

    await waitFor(() => {
      expect(result.current.state.status).toBe("success");
    });

    act(() => {
      authStore.beginRefresh();
    });

    expect(result.current.sessions).toEqual(snapshot.sessions);

    const attempt = authStore.getState();

    if (attempt.status !== "refreshing") {
      throw new Error("Refresh did not start");
    }

    await act(async () => {
      authStore.completeRefresh(attempt, {
        accessToken: "new.payload.signature",

        tokenType: "Bearer",

        expiresIn: 900,
      });
    });

    expect(service.loadSessions).toHaveBeenCalledTimes(1);

    expect(result.current.state.status).toBe("success");
  });

  it("should clear session list after logout", async () => {
    const { result } = renderHook(() => useSessions(service));

    await waitFor(() => {
      expect(result.current.state.status).toBe("success");
    });

    act(() => {
      authStore.clearSession("logout");
    });

    expect(result.current.sessions).toEqual([]);

    expect(result.current.snapshot).toBeNull();

    expect(result.current.state.status).toBe("idle");
  });

  it("should ignore pending response after logout", async () => {
    const request = deferred<SessionListResult>();

    service.loadSessions.mockReturnValueOnce(request.promise);

    const { result } = renderHook(() => useSessions(service));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(true);
    });

    act(() => {
      authStore.clearSession("logout");
    });

    await act(async () => {
      request.resolve(listSuccess);
    });

    expect(result.current.sessions).toEqual([]);

    expect(result.current.state.status).toBe("idle");
  });

  it("should prevent duplicate reload", async () => {
    const request = deferred<SessionListResult>();

    service.loadSessions.mockReturnValueOnce(request.promise);

    const { result } = renderHook(() => useSessions(service));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(true);
    });

    await act(async () => {
      expect(await result.current.reload()).toEqual({
        status: "busy",
      });
    });

    expect(service.loadSessions).toHaveBeenCalledTimes(1);

    await act(async () => {
      request.resolve(listSuccess);
    });
  });

  it("should abort pending request on unmount", async () => {
    const request = deferred<SessionListResult>();

    service.loadSessions.mockReturnValueOnce(request.promise);

    const { unmount } = renderHook(() => useSessions(service));

    await waitFor(() => {
      expect(service.loadSessions).toHaveBeenCalledTimes(1);
    });

    const signal = service.loadSessions.mock.calls[0]?.[0]?.signal;

    unmount();

    expect(signal?.aborted).toBe(true);

    await act(async () => {
      request.resolve(listSuccess);
    });
  });
});

describe("useRevokeSession", () => {
  it("should initialize with idle mutation state", () => {
    const { result } = renderHook(() => useRevokeSession(service));

    expect(result.current.mutationState.status).toBe("idle");

    expect(result.current.isRevoking).toBe(false);

    expect(result.current.error).toBeNull();
  });

  it("should revoke another session", async () => {
    const { result } = renderHook(() => useRevokeSession(service));

    await act(async () => {
      expect(
        await result.current.revoke(
          snapshot,

          otherId,
        ),
      ).toEqual(revokeSuccess);
    });

    expect(service.revokeSession).toHaveBeenCalledWith(
      snapshot,

      otherId,

      {
        signal: expect.any(AbortSignal),
      },
    );

    expect(result.current.isRevoking).toBe(false);
  });

  it("should expose the target being revoked", async () => {
    const request = deferred<SessionRevocationResult>();

    service.revokeSession.mockReturnValueOnce(request.promise);

    const { result } = renderHook(() => useRevokeSession(service));

    let pending!: Promise<SessionRevocationResult>;

    act(() => {
      pending = result.current.revoke(
        snapshot,

        otherId,
      );
    });

    expect(result.current.isRevoking).toBe(true);

    expect(result.current.revokingPublicId).toBe(otherId);

    await act(async () => {
      request.resolve(revokeSuccess);

      await pending;
    });

    expect(result.current.isRevoking).toBe(false);
  });

  it("should prevent duplicate revocation", async () => {
    const request = deferred<SessionRevocationResult>();

    service.revokeSession.mockReturnValueOnce(request.promise);

    const { result } = renderHook(() => useRevokeSession(service));

    let pending!: Promise<SessionRevocationResult>;

    act(() => {
      pending = result.current.revoke(
        snapshot,

        otherId,
      );
    });

    await act(async () => {
      expect(
        await result.current.revoke(
          snapshot,

          otherId,
        ),
      ).toEqual({
        status: "busy",
      });
    });

    expect(service.revokeSession).toHaveBeenCalledTimes(1);

    await act(async () => {
      request.resolve(revokeSuccess);

      await pending;
    });
  });

  it("should expose and clear revocation error", async () => {
    service.revokeSession.mockResolvedValueOnce({
      status: "failed",

      error: sessionError,
    });

    const { result } = renderHook(() => useRevokeSession(service));

    await act(async () => {
      await result.current.revoke(
        snapshot,

        otherId,
      );
    });

    expect(result.current.error).toEqual(sessionError);

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
  });

  it("should reject revocation without session", async () => {
    authStore.clearSession();

    const { result } = renderHook(() => useRevokeSession(service));

    await act(async () => {
      expect(
        await result.current.revoke(
          snapshot,

          otherId,
        ),
      ).toEqual({
        status: "no-session",
      });
    });

    expect(service.revokeSession).not.toHaveBeenCalled();
  });

  it("should ignore revocation response after logout", async () => {
    const request = deferred<SessionRevocationResult>();

    service.revokeSession.mockReturnValueOnce(request.promise);

    const { result } = renderHook(() => useRevokeSession(service));

    let pending!: Promise<SessionRevocationResult>;

    act(() => {
      pending = result.current.revoke(
        snapshot,

        otherId,
      );
    });

    act(() => {
      authStore.clearSession("logout");
    });

    await act(async () => {
      request.resolve(revokeSuccess);

      expect(await pending).toEqual({
        status: "session-changed",
      });
    });

    expect(result.current.isRevoking).toBe(false);

    expect(result.current.error).toBeNull();
  });
});
