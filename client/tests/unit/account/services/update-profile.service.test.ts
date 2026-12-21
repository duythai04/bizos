import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../../../../src/lib/http/api-error";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import { createUpdateProfileService } from "../../../../src/features/core/account/services/update-profile.service";

import {
  loginFixture,
  profileFixture,
  deferred,
} from "../fixtures/user-profile.fixture";

import type { UpdateProfileResponse } from "../../../../src/features/core/account/types/update-profile.types";

describe("update profile service", () => {
  let store: ReturnType<typeof createAuthStore>;

  const request = {
    fullName: "Nguyễn Văn BizOS",

    phoneNumber: "0912345678",
  };

  const updatedProfile: UpdateProfileResponse = {
    ...profileFixture,

    ...request,
  };

  function setup() {
    const api = {
      updateProfile: vi.fn().mockResolvedValue(updatedProfile),
    };

    const invalidateCsrfToken = vi.fn();

    const service = createUpdateProfileService(
      store,

      api,

      {
        runExclusive: async <T>(operation: () => Promise<T>): Promise<T> =>
          operation(),

        invalidateCsrfToken,
      },
    );

    return {
      api,

      service,

      invalidateCsrfToken,
    };
  }

  beforeEach(() => {
    store = createAuthStore();

    store.setAuthenticated(loginFixture);
  });

  afterEach(() => {
    store.clearSession();
  });

  it("should update current user profile", async () => {
    const { service } = setup();

    expect(await service.updateProfile(request)).toEqual({
      status: "success",

      profile: updatedProfile,
    });
  });

  it("should synchronize authentication store", async () => {
    const { service } = setup();

    await service.updateProfile(request);

    expect(store.getSession()?.response.user.fullName).toBe(request.fullName);
  });

  it("should forward current access token", async () => {
    const { service, api } = setup();

    await service.updateProfile(request);

    expect(api.updateProfile).toHaveBeenCalledWith(
      request,

      loginFixture.accessToken,

      {
        signal: expect.any(AbortSignal),
      },
    );
  });

  it("should invalidate cached CSRF token", async () => {
    const { service, invalidateCsrfToken } = setup();

    await service.updateProfile(request);

    expect(invalidateCsrfToken).toHaveBeenCalledTimes(1);
  });

  it("should preserve session expiration", async () => {
    const { service } = setup();

    const expiresAt = store.getSession()?.accessTokenExpiresAt;

    await service.updateProfile(request);

    expect(store.getSession()?.accessTokenExpiresAt).toBe(expiresAt);
  });

  it("should reject unauthenticated requests", async () => {
    const { service, api } = setup();

    store.clearSession();

    expect(await service.updateProfile(request)).toEqual({
      status: "not-ready",
    });

    expect(api.updateProfile).not.toHaveBeenCalled();
  });

  it("should reject requests while refreshing", async () => {
    const { service, api } = setup();

    store.beginRefresh();

    expect(await service.updateProfile(request)).toEqual({
      status: "not-ready",
    });

    expect(api.updateProfile).not.toHaveBeenCalled();
  });

  it("should reject invalid profile input", async () => {
    const { service, api } = setup();

    const result = await service.updateProfile({
      ...request,

      fullName: "",
    });

    expect(result).toMatchObject({
      status: "failed",

      error: {
        kind: "validation",

        fieldErrors: {
          fullName: expect.any(String),
        },
      },
    });

    expect(api.updateProfile).not.toHaveBeenCalled();
  });

  it("should reject concurrent profile updates", async () => {
    const { service, api } = setup();

    const response = deferred<UpdateProfileResponse>();

    api.updateProfile.mockReturnValue(response.promise);

    const first = service.updateProfile(request);

    expect(service.isUpdating()).toBe(true);

    expect(await service.updateProfile(request)).toEqual({
      status: "busy",
    });

    response.resolve(updatedProfile);

    await first;

    expect(api.updateProfile).toHaveBeenCalledTimes(1);

    expect(service.isUpdating()).toBe(false);
  });

  it("should reject another user's profile", async () => {
    const { service, api } = setup();

    api.updateProfile.mockResolvedValue({
      ...updatedProfile,

      publicId: "another-user",
    });

    expect(await service.updateProfile(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-response",
      },
    });

    expect(store.getSession()?.response.user.fullName).toBe(
      loginFixture.user.fullName,
    );
  });

  it("should reject an inactive user response", async () => {
    const { service, api } = setup();

    api.updateProfile.mockResolvedValue({
      ...updatedProfile,

      status: "DISABLED",
    });

    expect(await service.updateProfile(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-response",
      },
    });
  });

  it("should reject an unexpected profile response", async () => {
    const { service, api } = setup();

    api.updateProfile.mockResolvedValue({
      ...updatedProfile,

      fullName: "Unexpected Name",
    });

    expect(await service.updateProfile(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-response",
      },
    });
  });

  it("should normalize validation errors", async () => {
    const { service, api } = setup();

    api.updateProfile.mockRejectedValue(
      new ApiError({
        kind: "http",

        code: "VALIDATION_ERROR",

        status: 400,

        message: "Validation failed",

        errors: [
          {
            field: "phoneNumber",

            message: "Số điện thoại không hợp lệ",
          },
        ],
      }),
    );

    expect(await service.updateProfile(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "validation",

        outcome: "rejected",

        fieldErrors: {
          phoneNumber: "Số điện thoại không hợp lệ",
        },
      },
    });
  });

  it("should normalize unauthorized errors without retrying", async () => {
    const { service, api } = setup();

    api.updateProfile.mockRejectedValue(
      new ApiError({
        kind: "http",

        code: "UNAUTHORIZED",

        status: 401,

        message: "Unauthorized",
      }),
    );

    expect(await service.updateProfile(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "unauthorized",
      },
    });

    expect(api.updateProfile).toHaveBeenCalledTimes(1);
  });

  it("should normalize network errors without retrying", async () => {
    const { service, api } = setup();

    api.updateProfile.mockRejectedValue(
      new ApiError({
        kind: "network",

        code: "NETWORK_ERROR",

        message: "Network error",
      }),
    );

    expect(await service.updateProfile(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "network",

        outcome: "unknown",
      },
    });

    expect(api.updateProfile).toHaveBeenCalledTimes(1);
  });

  it("should not update store after logout", async () => {
    const { service, api } = setup();

    const response = deferred<UpdateProfileResponse>();

    api.updateProfile.mockReturnValue(response.promise);

    const promise = service.updateProfile(request);

    store.clearSession("logout");

    response.resolve(updatedProfile);

    expect(await promise).toEqual({
      status: "session-changed",
    });

    expect(store.getSession()).toBeNull();
  });

  it("should synchronize profile during token refresh", async () => {
    const { service, api } = setup();

    const response = deferred<UpdateProfileResponse>();

    api.updateProfile.mockReturnValue(response.promise);

    const promise = service.updateProfile(request);

    const attempt = store.beginRefresh()!;

    response.resolve(updatedProfile);

    expect(await promise).toMatchObject({
      status: "success",
    });

    expect(store.getState()).toBe(attempt);

    store.completeRefresh(attempt, {
      accessToken: "new.access.token",

      tokenType: "Bearer",

      expiresIn: 900,
    });

    expect(store.getSession()?.response.user.fullName).toBe(request.fullName);
  });

  it("should reject an already cancelled request", async () => {
    const { service, api } = setup();

    const controller = new AbortController();

    controller.abort();

    expect(
      await service.updateProfile(request, {
        signal: controller.signal,
      }),
    ).toEqual({
      status: "cancelled",
    });

    expect(api.updateProfile).not.toHaveBeenCalled();
  });

  it("should mark interrupted dispatched requests as uncertain", async () => {
    const { service, api } = setup();

    const response = deferred<UpdateProfileResponse>();

    api.updateProfile.mockReturnValue(response.promise);

    const controller = new AbortController();

    const promise = service.updateProfile(
      request,

      {
        signal: controller.signal,
      },
    );

    controller.abort();

    response.reject(
      new DOMException(
        "Request cancelled",

        "AbortError",
      ),
    );

    expect(await promise).toMatchObject({
      status: "failed",

      error: {
        kind: "cancelled",

        outcome: "unknown",
      },
    });

    expect(service.isUpdating()).toBe(false);
  });

  it("should release pending state after failure", async () => {
    const { service, api } = setup();

    api.updateProfile.mockRejectedValueOnce(new Error("Unexpected error"));

    await service.updateProfile(request);

    expect(service.isUpdating()).toBe(false);

    expect(await service.updateProfile(request)).toMatchObject({
      status: "success",
    });
  });
});
