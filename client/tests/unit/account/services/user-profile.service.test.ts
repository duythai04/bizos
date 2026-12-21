import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../../../../src/lib/http/api-error";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import {
  createUserProfileService,
  type UserProfileApi,
} from "../../../../src/features/core/account/services/user-profile.service";

import type { UserProfile } from "../../../../src/features/core/account/types/user-profile.types";

import {
  loginFixture,
  profileFixture,
  deferred,
} from "../fixtures/user-profile.fixture";

describe("user profile service", () => {
  const store = createAuthStore();

  const api = {
    getCurrentUser: vi.fn<UserProfileApi["getCurrentUser"]>(),
  };

  const service = createUserProfileService(store, api);

  beforeEach(() => {
    vi.resetAllMocks();

    store.setAuthenticated(loginFixture);

    api.getCurrentUser.mockResolvedValue(profileFixture);
  });

  afterEach(() => {
    store.clearSession();
  });

  it("should load current user profile", async () => {
    expect(await service.loadProfile()).toEqual({
      status: "success",
      profile: profileFixture,
    });
  });

  it("should forward current access token", async () => {
    await service.loadProfile();

    expect(api.getCurrentUser).toHaveBeenCalledWith(loginFixture.accessToken, {
      signal: expect.any(AbortSignal),
      recoverUnauthorized: true,
    });
  });

  it("should not load without authenticated session", async () => {
    store.clearSession();

    expect(await service.loadProfile()).toEqual({
      status: "not-ready",
    });

    expect(api.getCurrentUser).not.toHaveBeenCalled();
  });

  it("should not start profile request while refreshing", async () => {
    store.beginRefresh();

    expect(await service.loadProfile()).toEqual({
      status: "not-ready",
    });

    expect(api.getCurrentUser).not.toHaveBeenCalled();
  });

  it("should reject an aborted request", async () => {
    const controller = new AbortController();

    controller.abort();

    expect(
      await service.loadProfile({
        signal: controller.signal,
      }),
    ).toEqual({
      status: "cancelled",
    });

    expect(api.getCurrentUser).not.toHaveBeenCalled();
  });

  it("should reject a profile belonging to another user", async () => {
    api.getCurrentUser.mockResolvedValue({
      ...profileFixture,

      publicId: "770e8400-e29b-41d4-a716-446655440000",
    });

    const result = await service.loadProfile();

    expect(result).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-response",
      },
    });
  });

  it("should reject an inactive profile", async () => {
    api.getCurrentUser.mockResolvedValue({
      ...profileFixture,

      status: "SUSPENDED",
    });

    expect(await service.loadProfile()).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-response",
      },
    });
  });

  it("should reject an unverified profile", async () => {
    api.getCurrentUser.mockResolvedValue({
      ...profileFixture,

      emailVerified: false,
    });

    expect(await service.loadProfile()).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-response",
      },
    });
  });

  it("should normalize network errors", async () => {
    api.getCurrentUser.mockRejectedValue(
      new ApiError({
        kind: "network",

        code: "NETWORK_ERROR",

        message: "Network failed",
      }),
    );

    expect(await service.loadProfile()).toMatchObject({
      status: "failed",

      error: {
        kind: "network",
      },
    });
  });

  it("should normalize unauthorized errors", async () => {
    api.getCurrentUser.mockRejectedValue(
      new ApiError({
        kind: "http",

        code: "UNAUTHORIZED",

        status: 401,

        message: "Unauthorized",
      }),
    );

    expect(await service.loadProfile()).toMatchObject({
      status: "failed",

      error: {
        kind: "unauthorized",
      },
    });
  });

  it("should normalize invalid response errors", async () => {
    api.getCurrentUser.mockRejectedValue(
      new ApiError({
        kind: "invalid-response",

        code: "INVALID_AUTH_RESPONSE",

        message: "Invalid response",
      }),
    );

    expect(await service.loadProfile()).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-response",
      },
    });
  });

  it("should cancel an active request", async () => {
    const pending = deferred<UserProfile>();

    api.getCurrentUser.mockReturnValue(pending.promise);

    const controller = new AbortController();

    const request = service.loadProfile({
      signal: controller.signal,
    });

    controller.abort();

    pending.resolve(profileFixture);

    expect(await request).toEqual({
      status: "cancelled",
    });
  });

  it("should reject a response after logout", async () => {
    const pending = deferred<UserProfile>();

    api.getCurrentUser.mockReturnValue(pending.promise);

    const request = service.loadProfile();

    store.clearSession("logout");

    pending.resolve(profileFixture);

    expect(await request).toEqual({
      status: "session-changed",
    });
  });

  it("should abort request when session changes", async () => {
    const pending = deferred<UserProfile>();

    api.getCurrentUser.mockReturnValue(pending.promise);

    const request = service.loadProfile();

    store.setAuthenticated({
      ...loginFixture,

      session: {
        ...loginFixture.session,

        publicId: "880e8400-e29b-41d4-a716-446655440000",
      },
    });

    expect(api.getCurrentUser.mock.calls[0][1]?.signal?.aborted).toBe(true);

    pending.resolve(profileFixture);

    expect(await request).toEqual({
      status: "session-changed",
    });
  });

  it("should preserve profile request across token refresh", async () => {
    const pending = deferred<UserProfile>();

    api.getCurrentUser.mockReturnValue(pending.promise);

    const request = service.loadProfile();

    const attempt = store.beginRefresh();

    expect(attempt).not.toBeNull();

    if (!attempt) {
      throw new Error("Refresh could not start");
    }

    store.completeRefresh(attempt, {
      accessToken: "new.payload.signature",

      tokenType: "Bearer",

      expiresIn: 900,
    });

    pending.resolve(profileFixture);

    expect(await request).toEqual({
      status: "success",

      profile: profileFixture,
    });
  });

  it("should not modify authentication state", async () => {
    const originalState = store.getState();

    await service.loadProfile();

    expect(store.getState()).toBe(originalState);
  });
});
