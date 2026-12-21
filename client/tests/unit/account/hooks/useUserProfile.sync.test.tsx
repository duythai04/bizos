// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import { useUserProfile } from "../../../../src/features/core/account/hooks/useUserProfile";

import type { ProfileLoadResult } from "../../../../src/features/core/account/types/user-profile.types";

import {
  deferred,
  loginFixture,
  profileFixture,
} from "../fixtures/user-profile.fixture";

describe("user profile synchronization", () => {
  const identity = {
    userPublicId: loginFixture.user.publicId,

    sessionPublicId: loginFixture.session.publicId,
  };

  const updatedProfile = {
    ...profileFixture,

    fullName: "Nguyễn Văn BizOS",

    phoneNumber: "0912345678",
  };

  async function setup() {
    const service = {
      loadProfile: vi.fn().mockResolvedValue({
        status: "success",

        profile: profileFixture,
      }),
    };

    const hook = renderHook(() => useUserProfile(service));

    await waitFor(() => {
      expect(hook.result.current.state.status).toBe("success");
    });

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

  it("should accept updated profile without another request", async () => {
    const { result, service } = await setup();

    act(() => {
      expect(
        result.current.acceptUpdatedProfile(
          identity,

          updatedProfile,
        ),
      ).toBe(true);
    });

    expect(result.current.profile).toEqual(updatedProfile);

    expect(service.loadProfile).toHaveBeenCalledTimes(1);
  });

  it("should reject another user's profile", async () => {
    const { result } = await setup();

    act(() => {
      expect(
        result.current.acceptUpdatedProfile(
          identity,

          {
            ...updatedProfile,

            publicId: "another-user",
          },
        ),
      ).toBe(false);
    });

    expect(result.current.profile).toEqual(profileFixture);
  });

  it("should reject a different session identity", async () => {
    const { result } = await setup();

    act(() => {
      expect(
        result.current.acceptUpdatedProfile(
          {
            ...identity,

            sessionPublicId: "another-session",
          },

          updatedProfile,
        ),
      ).toBe(false);
    });

    expect(result.current.profile).toEqual(profileFixture);
  });

  it("should reject an inactive profile", async () => {
    const { result } = await setup();

    act(() => {
      expect(
        result.current.acceptUpdatedProfile(
          identity,

          {
            ...updatedProfile,

            status: "DISABLED",
          },
        ),
      ).toBe(false);
    });

    expect(result.current.profile).toEqual(profileFixture);
  });

  it("should reject an unverified profile", async () => {
    const { result } = await setup();

    act(() => {
      expect(
        result.current.acceptUpdatedProfile(
          identity,

          {
            ...updatedProfile,

            emailVerified: false,
          },
        ),
      ).toBe(false);
    });
  });

  it("should prevent stale requests from overwriting updated profile", async () => {
    const {
      result,

      service,
    } = await setup();

    const response = deferred<ProfileLoadResult>();

    service.loadProfile.mockReturnValueOnce(response.promise);

    let request = Promise.resolve();

    act(() => {
      request = result.current.reload();
    });

    await waitFor(() => {
      expect(service.loadProfile).toHaveBeenCalledTimes(2);
    });

    const signal = service.loadProfile.mock.calls[1][0].signal;

    act(() => {
      result.current.acceptUpdatedProfile(
        identity,

        updatedProfile,
      );
    });

    expect(signal.aborted).toBe(true);

    await act(async () => {
      response.resolve({
        status: "success",

        profile: profileFixture,
      });

      await request;
    });

    expect(result.current.profile).toEqual(updatedProfile);
  });

  it("should accept updated profile while refreshing", async () => {
    const { result } = await setup();

    act(() => {
      const attempt = authStore.beginRefresh();

      expect(attempt).not.toBeNull();

      expect(
        result.current.acceptUpdatedProfile(
          identity,

          updatedProfile,
        ),
      ).toBe(true);
    });

    expect(result.current.profile).toEqual(updatedProfile);

    expect(authStore.getState().status).toBe("refreshing");
  });

  it("should reject profile synchronization after logout", async () => {
    const { result } = await setup();

    act(() => {
      authStore.clearSession("logout");

      expect(
        result.current.acceptUpdatedProfile(
          identity,

          updatedProfile,
        ),
      ).toBe(false);
    });

    expect(result.current.profile).toBeNull();

    expect(result.current.state.status).toBe("idle");
  });
});
