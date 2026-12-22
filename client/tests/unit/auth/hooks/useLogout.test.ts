// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { ApiError } from "../../../../src/lib/http";

import {
  useLogout,
  type LogoutOutcome,
} from "../../../../src/features/core/auth/hooks/useLogout";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

const apiMock = vi.hoisted(() => ({
  logout: vi.fn(),
}));

vi.mock("../../../../src/features/core/auth/api/auth.api", () => ({
  authApi: apiMock,
}));

const accessToken = "header.payload.signature";

function seedLoginSession(token = accessToken) {
  authStore.setAuthenticated({
    accessToken: token,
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
  });
}

function createApiError(status: number, code: string) {
  return Object.defineProperties(Object.create(ApiError.prototype), {
    status: { value: status },
    code: { value: code },
    kind: { value: "http" },
  });
}

describe("useLogout", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    authStore.clearSession("manual");
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession("manual");
  });

  it("should reject logout without session", async () => {
    const { result } = renderHook(() => useLogout());

    await act(async () => {
      expect(await result.current.logout()).toBe("no-session");
    });

    expect(apiMock.logout).not.toHaveBeenCalled();
  });

  it("should logout and clear local session", async () => {
    seedLoginSession();

    apiMock.logout.mockResolvedValue({
      loggedOut: true,
    });

    const { result } = renderHook(() => useLogout());

    await act(async () => {
      expect(await result.current.logout()).toBe("success");
    });

    expect(apiMock.logout).toHaveBeenCalledWith(
      accessToken,

      expect.objectContaining({
        signal: expect.anything(),
      }),
    );

    expect(authStore.getSession()).toBeNull();

    expect(result.current.errorMessage).toBeNull();
  });

  it("should preserve session after unauthorized response", async () => {
    seedLoginSession();

    apiMock.logout.mockRejectedValue(createApiError(401, "UNAUTHORIZED"));

    const { result } = renderHook(() => useLogout());

    await act(async () => {
      expect(await result.current.logout()).toBe("failed");
    });

    expect(authStore.getSession()).not.toBeNull();

    expect(result.current.errorMessage).toContain("Phiên đăng nhập");
  });

  it("should preserve session after csrf error", async () => {
    seedLoginSession();

    apiMock.logout.mockRejectedValue(createApiError(403, "INVALID_CSRF_TOKEN"));

    const { result } = renderHook(() => useLogout());

    await act(async () => {
      expect(await result.current.logout()).toBe("failed");
    });

    expect(authStore.getSession()).not.toBeNull();

    expect(result.current.errorMessage).toContain("Phiên yêu cầu");
  });

  it("should preserve session after unexpected error", async () => {
    seedLoginSession();

    apiMock.logout.mockRejectedValue(new Error("Unexpected error"));

    const { result } = renderHook(() => useLogout());

    await act(async () => {
      expect(await result.current.logout()).toBe("failed");
    });

    expect(authStore.getSession()).not.toBeNull();

    expect(result.current.isLoggingOut).toBe(false);
  });

  it("should allow retry after failed logout", async () => {
    seedLoginSession();

    apiMock.logout
      .mockRejectedValueOnce(new Error("Request failed"))
      .mockResolvedValueOnce({
        loggedOut: true,
      });

    const { result } = renderHook(() => useLogout());

    await act(async () => {
      expect(await result.current.logout()).toBe("failed");
    });

    await act(async () => {
      expect(await result.current.logout()).toBe("success");
    });

    expect(apiMock.logout).toHaveBeenCalledTimes(2);

    expect(authStore.getSession()).toBeNull();
  });

  it("should prevent duplicate requests while logging out", async () => {
    seedLoginSession();

    let resolveLogout!: (value: unknown) => void;

    apiMock.logout.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogout = resolve;
        }),
    );

    const { result } = renderHook(() => useLogout());

    let operation!: Promise<LogoutOutcome>;

    act(() => {
      operation = result.current.logout();
    });

    expect(result.current.isLoggingOut).toBe(true);

    await act(async () => {
      expect(await result.current.logout()).toBe("busy");
    });

    expect(apiMock.logout).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveLogout({
        loggedOut: true,
      });

      expect(await operation).toBe("success");
    });

    expect(result.current.isLoggingOut).toBe(false);
  });

  it("should not clear newer login session", async () => {
    seedLoginSession();

    let resolveLogout!: (value: unknown) => void;

    apiMock.logout.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogout = resolve;
        }),
    );

    const { result } = renderHook(() => useLogout());

    let operation!: Promise<LogoutOutcome>;

    act(() => {
      operation = result.current.logout();
    });

    seedLoginSession("new.header.signature");

    await act(async () => {
      resolveLogout({
        loggedOut: true,
      });

      expect(await operation).toBe("session-changed");
    });

    expect(authStore.getSession()?.response.accessToken).toBe(
      "new.header.signature",
    );
  });

  it("should abort pending logout on unmount", async () => {
    seedLoginSession();

    apiMock.logout.mockImplementation(
      (_token: string, options: { signal: AbortSignal }) =>
        new Promise((_, reject) => {
          options.signal.addEventListener(
            "abort",

            () => {
              reject(new DOMException("Aborted", "AbortError"));
            },

            { once: true },
          );
        }),
    );

    const { result, unmount } = renderHook(() => useLogout());

    let operation!: Promise<LogoutOutcome>;

    act(() => {
      operation = result.current.logout();
    });

    const signal = apiMock.logout.mock.calls[0][1].signal;

    unmount();

    expect(signal.aborted).toBe(true);

    expect(await operation).toBe("cancelled");

    expect(authStore.getSession()).not.toBeNull();
  });
});
