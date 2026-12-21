// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import { useUserProfile } from "../../../../src/features/core/account/hooks/useUserProfile";

import type { ProfileLoadResult } from "../../../../src/features/core/account/types/user-profile.types";

import type { userProfileService } from "../../../../src/features/core/account/services/user-profile.service";

import {
  deferred,
  loginFixture,
  profileFixture,
} from "../fixtures/user-profile.fixture";

describe("useUserProfile", () => {
  const service = {
    loadProfile: vi.fn<typeof userProfileService.loadProfile>(),
  };

  beforeEach(() => {
    vi.resetAllMocks();

    authStore.setAuthenticated(loginFixture);

    service.loadProfile.mockResolvedValue({
      status: "success",

      profile: profileFixture,
    });
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession();
  });

  it("should automatically load profile", async () => {
    const { result } = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(result.current.state.status).toBe("success");
    });

    expect(result.current.profile).toEqual(profileFixture);

    expect(service.loadProfile).toHaveBeenCalledTimes(1);
  });

  it("should expose loading state", async () => {
    const pending = deferred<ProfileLoadResult>();

    service.loadProfile.mockReturnValue(pending.promise);

    const { result } = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(true);
    });

    expect(result.current.canReload).toBe(false);

    await act(async () => {
      pending.resolve({
        status: "success",

        profile: profileFixture,
      });
    });

    expect(result.current.isLoading).toBe(false);
  });

  it("should deduplicate concurrent reload requests", async () => {
    const pending = deferred<ProfileLoadResult>();

    service.loadProfile.mockReturnValue(pending.promise);

    const { result } = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(service.loadProfile).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      const first = result.current.reload();

      const second = result.current.reload();

      expect(first).toBe(second);

      pending.resolve({
        status: "success",

        profile: profileFixture,
      });

      await first;
    });

    expect(service.loadProfile).toHaveBeenCalledTimes(1);
  });

  it("should expose errors and support retry", async () => {
    service.loadProfile.mockResolvedValueOnce({
      status: "failed",

      error: {
        kind: "network",

        message: "Không thể kết nối máy chủ",
      },
    });

    const { result } = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(result.current.state.status).toBe("error");
    });

    expect(result.current.error?.kind).toBe("network");

    await act(async () => {
      await result.current.reload();
    });

    expect(result.current.state.status).toBe("success");

    expect(service.loadProfile).toHaveBeenCalledTimes(2);
  });

  it("should not reload during token refresh", async () => {
    const { result } = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(result.current.state.status).toBe("success");
    });

    act(() => {
      const attempt = authStore.beginRefresh();

      if (!attempt) {
        throw new Error("Refresh could not start");
      }

      authStore.completeRefresh(attempt, {
        accessToken: "new.payload.signature",

        tokenType: "Bearer",

        expiresIn: 900,
      });
    });

    expect(result.current.profile).toEqual(profileFixture);

    expect(service.loadProfile).toHaveBeenCalledTimes(1);
  });

  it("should hide profile after logout", async () => {
    const { result } = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(result.current.profile).not.toBeNull();
    });

    act(() => {
      authStore.clearSession("logout");
    });

    expect(result.current.profile).toBeNull();

    expect(result.current.canReload).toBe(false);
  });

  it("should ignore an old response after session change", async () => {
    const pending = deferred<ProfileLoadResult>();

    service.loadProfile.mockReturnValueOnce(pending.promise);

    const { result } = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(service.loadProfile).toHaveBeenCalledTimes(1);
    });

    act(() => {
      authStore.setAuthenticated({
        ...loginFixture,

        session: {
          ...loginFixture.session,

          publicId: "990e8400-e29b-41d4-a716-446655440000",
        },
      });
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe("success");
    });

    await act(async () => {
      pending.resolve({
        status: "success",

        profile: {
          ...profileFixture,

          fullName: "Old session response",
        },
      });
    });

    expect(result.current.profile?.fullName).toBe(profileFixture.fullName);

    expect(service.loadProfile).toHaveBeenCalledTimes(2);
  });

  it("should cancel request on unmount", async () => {
    const pending = deferred<ProfileLoadResult>();

    service.loadProfile.mockReturnValue(pending.promise);

    const { unmount } = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(service.loadProfile).toHaveBeenCalledTimes(1);
    });

    const signal = service.loadProfile.mock.calls[0][0]?.signal;

    unmount();

    expect(signal?.aborted).toBe(true);

    await act(async () => {
      pending.resolve({
        status: "cancelled",
      });
    });
  });
});
