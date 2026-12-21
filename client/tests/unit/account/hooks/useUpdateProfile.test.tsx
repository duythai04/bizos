// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import { useUpdateProfile } from "../../../../src/features/core/account/hooks/useUpdateProfile";

import type { UpdateProfileResult } from "../../../../src/features/core/account/types/update-profile.types";

import {
  deferred,
  loginFixture,
  profileFixture,
} from "../fixtures/user-profile.fixture";

describe("useUpdateProfile", () => {
  const request = {
    fullName: "Nguyễn Văn BizOS",

    phoneNumber: "0912345678",
  };

  const successResult: UpdateProfileResult = {
    status: "success",

    profile: {
      ...profileFixture,

      ...request,
    },
  };

  const validationResult: UpdateProfileResult = {
    status: "failed",

    error: {
      kind: "validation",

      message: "Validation failed",

      outcome: "rejected",

      fieldErrors: {
        fullName: "Họ tên không hợp lệ",
      },
    },
  };

  const uncertainResult: UpdateProfileResult = {
    status: "failed",

    error: {
      kind: "network",

      message: "Network error",

      outcome: "unknown",

      fieldErrors: {},
    },
  };

  function setup() {
    const service = {
      updateProfile: vi.fn().mockResolvedValue(successResult),
    };

    const hook = renderHook(() => useUpdateProfile(service));

    return {
      service,

      ...hook,
    };
  }

  beforeEach(() => {
    authStore.setAuthenticated(loginFixture);
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession();

    vi.restoreAllMocks();
  });

  it("should initialize with idle state", () => {
    const { result } = setup();

    expect(result.current.state.status).toBe("idle");

    expect(result.current.isSubmitting).toBe(false);

    expect(result.current.canSubmit).toBe(true);

    expect(result.current.error).toBeNull();
  });

  it("should submit profile successfully", async () => {
    const { result, service } = setup();

    await act(async () => {
      await result.current.submit(request);
    });

    expect(service.updateProfile).toHaveBeenCalledWith(request);

    expect(result.current.state).toEqual(successResult);
  });

  it("should expose submitting state", async () => {
    const { result, service } = setup();

    const response = deferred<UpdateProfileResult>();

    service.updateProfile.mockReturnValue(response.promise);

    let submission: Promise<UpdateProfileResult | null>;

    act(() => {
      submission = result.current.submit(request);
    });

    expect(result.current.isSubmitting).toBe(true);

    expect(result.current.canSubmit).toBe(false);

    await act(async () => {
      response.resolve(successResult);

      await submission;
    });

    expect(result.current.isSubmitting).toBe(false);

    expect(result.current.state.status).toBe("success");
  });

  it("should prevent duplicate submissions", async () => {
    const { result, service } = setup();

    const response = deferred<UpdateProfileResult>();

    service.updateProfile.mockReturnValue(response.promise);

    await act(async () => {
      const first = result.current.submit(request);

      expect(await result.current.submit(request)).toEqual({
        status: "busy",
      });

      response.resolve(successResult);

      await first;
    });

    expect(service.updateProfile).toHaveBeenCalledTimes(1);
  });

  it("should expose validation errors", async () => {
    const { result, service } = setup();

    service.updateProfile.mockResolvedValue(validationResult);

    await act(async () => {
      await result.current.submit(request);
    });

    expect(result.current.error).toMatchObject({
      kind: "validation",

      fieldErrors: {
        fullName: "Họ tên không hợp lệ",
      },
    });

    expect(result.current.canSubmit).toBe(true);
  });

  it("should clear rejected request feedback", async () => {
    const { result, service } = setup();

    service.updateProfile.mockResolvedValue(validationResult);

    await act(async () => {
      await result.current.submit(request);
    });

    act(() => {
      result.current.clearFeedback();
    });

    expect(result.current.state.status).toBe("idle");

    expect(result.current.error).toBeNull();
  });

  it("should block retry after uncertain result", async () => {
    const { result, service } = setup();

    service.updateProfile.mockResolvedValue(uncertainResult);

    await act(async () => {
      await result.current.submit(request);
    });

    expect(result.current.isReloadRequired).toBe(true);

    expect(result.current.canSubmit).toBe(false);

    await act(async () => {
      expect(await result.current.submit(request)).toBeNull();
    });

    expect(service.updateProfile).toHaveBeenCalledTimes(1);
  });

  it("should not clear uncertain request feedback", async () => {
    const { result, service } = setup();

    service.updateProfile.mockResolvedValue(uncertainResult);

    await act(async () => {
      await result.current.submit(request);
    });

    act(() => {
      result.current.clearFeedback();
    });

    expect(result.current.isReloadRequired).toBe(true);

    expect(result.current.state.status).toBe("failed");
  });

  it("should reject requests without authentication", async () => {
    authStore.clearSession();

    const { result, service } = setup();

    expect(result.current.canSubmit).toBe(false);

    await act(async () => {
      expect(await result.current.submit(request)).toEqual({
        status: "not-ready",
      });
    });

    expect(service.updateProfile).not.toHaveBeenCalled();
  });

  it("should ignore pending response after logout", async () => {
    const { result, service } = setup();

    const response = deferred<UpdateProfileResult>();

    service.updateProfile.mockReturnValue(response.promise);

    await act(async () => {
      const submission = result.current.submit(request);

      authStore.clearSession("logout");

      response.resolve(successResult);

      expect(await submission).toBeNull();
    });

    expect(result.current.state.status).toBe("idle");

    expect(result.current.canSubmit).toBe(false);
  });

  it("should ignore response after unmount", async () => {
    const {
      result,

      service,

      unmount,
    } = setup();

    const response = deferred<UpdateProfileResult>();

    service.updateProfile.mockReturnValue(response.promise);

    let submission: Promise<UpdateProfileResult | null>;

    act(() => {
      submission = result.current.submit(request);
    });

    unmount();

    response.resolve(successResult);

    expect(await submission!).toBeNull();
  });

  it("should handle unexpected service failure", async () => {
    const { result, service } = setup();

    service.updateProfile.mockRejectedValue(new Error("Unexpected error"));

    await act(async () => {
      await result.current.submit(request);
    });

    expect(result.current.error).toMatchObject({
      kind: "unknown",

      outcome: "unknown",
    });

    expect(result.current.isSubmitting).toBe(false);

    expect(result.current.isReloadRequired).toBe(true);
  });
});
