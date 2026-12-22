// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import { useChangePassword } from "../../../../src/features/core/account/hooks/useChangePassword";

import type { ChangePasswordResult } from "../../../../src/features/core/account/types/change-password.types";

import { deferred, loginFixture } from "../fixtures/user-profile.fixture";

const request = {
  currentPassword: "CurrentTestPassword123!",

  newPassword: "NewTestPassword123!",

  confirmPassword: "NewTestPassword123!",
};

const successResult: ChangePasswordResult = {
  status: "success",

  data: {
    passwordChanged: true,

    revokedSessions: 2,

    reauthenticationRequired: true,
  },
};

const invalidPasswordResult: ChangePasswordResult = {
  status: "failed",

  error: {
    kind: "invalid-current-password",

    message: "Mật khẩu hiện tại không chính xác.",

    fieldErrors: {
      currentPassword: "Mật khẩu hiện tại không chính xác.",
    },

    outcome: "rejected",

    retryAfterSeconds: 0,
  },
};

const rateLimitResult: ChangePasswordResult = {
  status: "failed",

  error: {
    kind: "rate-limit",

    message: "Too many attempts",

    fieldErrors: {},

    outcome: "rejected",

    retryAfterSeconds: 3,
  },
};

describe("useChangePassword", () => {
  function setup() {
    const service = {
      changePassword: vi.fn().mockResolvedValue(successResult),
    };

    return {
      service,

      ...renderHook(() => useChangePassword(service)),
    };
  }

  beforeEach(() => {
    vi.useFakeTimers();

    authStore.setAuthenticated(loginFixture);
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession();

    vi.useRealTimers();

    vi.restoreAllMocks();
  });

  it("should initialize with idle state", () => {
    const { result } = setup();

    expect(result.current.state.status).toBe("idle");

    expect(result.current.canSubmit).toBe(true);

    expect(result.current.error).toBeNull();

    expect(result.current.remainingSeconds).toBe(0);
  });

  it("should submit a password change", async () => {
    const { result, service } = setup();

    await act(async () => {
      const outcome = await result.current.submit(request);

      expect(outcome).toEqual(successResult);
    });

    expect(service.changePassword).toHaveBeenCalledWith(request, {});
  });

  it("should expose submitting state", async () => {
    const { result, service } = setup();

    const pending = deferred<ChangePasswordResult>();

    service.changePassword.mockReturnValue(pending.promise);

    let submission!: Promise<ChangePasswordResult>;

    act(() => {
      submission = result.current.submit(request);
    });

    expect(result.current.isSubmitting).toBe(true);

    expect(result.current.canSubmit).toBe(false);

    await act(async () => {
      pending.resolve(successResult);

      await submission;
    });

    expect(result.current.isSubmitting).toBe(false);
  });

  it("should prevent duplicate submissions", async () => {
    const { result, service } = setup();

    const pending = deferred<ChangePasswordResult>();

    service.changePassword.mockReturnValue(pending.promise);

    let first!: Promise<ChangePasswordResult>;

    act(() => {
      first = result.current.submit(request);
    });

    await act(async () => {
      expect(await result.current.submit(request)).toEqual({
        status: "busy",
      });
    });

    expect(service.changePassword).toHaveBeenCalledTimes(1);

    await act(async () => {
      pending.resolve(successResult);

      await first;
    });
  });

  it("should expose current password errors", async () => {
    const { result, service } = setup();

    service.changePassword.mockResolvedValue(invalidPasswordResult);

    await act(async () => {
      await result.current.submit(request);
    });

    expect(result.current.error?.kind).toBe("invalid-current-password");

    expect(result.current.canSubmit).toBe(true);
  });

  it("should clear feedback", async () => {
    const { result, service } = setup();

    service.changePassword.mockResolvedValue(invalidPasswordResult);

    await act(async () => {
      await result.current.submit(request);
    });

    act(() => {
      result.current.clearFeedback();
    });

    expect(result.current.state.status).toBe("idle");
  });

  it("should start rate limit countdown", async () => {
    const { result, service } = setup();

    service.changePassword.mockResolvedValue(rateLimitResult);

    await act(async () => {
      await result.current.submit(request);
    });

    expect(result.current.isRateLimited).toBe(true);

    expect(result.current.remainingSeconds).toBe(3);

    expect(result.current.canSubmit).toBe(false);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.remainingSeconds).toBe(2);
  });

  it("should block requests during rate limit cooldown", async () => {
    const { result, service } = setup();

    service.changePassword.mockResolvedValue(rateLimitResult);

    await act(async () => {
      await result.current.submit(request);

      await result.current.submit(request);
    });

    expect(service.changePassword).toHaveBeenCalledTimes(1);
  });

  it("should allow submissions after cooldown expires", async () => {
    const { result, service } = setup();

    service.changePassword.mockResolvedValue(rateLimitResult);

    await act(async () => {
      await result.current.submit(request);
    });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current.remainingSeconds).toBe(0);

    expect(result.current.canSubmit).toBe(true);
  });

  it("should require reauthentication after password change", async () => {
    const { result, service } = setup();

    service.changePassword.mockImplementation(async () => {
      authStore.clearSession("password-changed");

      return successResult;
    });

    await act(async () => {
      expect(await result.current.submit(request)).toEqual(successResult);
    });

    expect(result.current.requiresReauthentication).toBe(true);

    expect(result.current.canSubmit).toBe(false);
  });

  it("should reject requests without authentication", async () => {
    authStore.clearSession();

    const { result, service } = setup();

    await act(async () => {
      expect(await result.current.submit(request)).toEqual({
        status: "not-ready",
      });
    });

    expect(service.changePassword).not.toHaveBeenCalled();
  });

  it("should request reauthentication on unexpected service failure", async () => {
    const { result, service } = setup();

    service.changePassword.mockRejectedValue(new Error("Unexpected failure"));

    await act(async () => {
      await result.current.submit(request);
    });

    expect(authStore.getState()).toMatchObject({
      status: "anonymous",

      reason: "password-change-uncertain",
    });
  });
});
