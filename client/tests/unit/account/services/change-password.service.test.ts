import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../../../../src/lib/http/api-error";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import { createAuthMutationLock } from "../../../../src/features/core/auth/services/auth-mutation-lock";

import {
  createChangePasswordService,
  type ChangePasswordDependencies,
} from "../../../../src/features/core/account/services/change-password.service";

import type { ChangePasswordResponse } from "../../../../src/features/core/account/types/change-password.types";

import { loginFixture, deferred } from "../fixtures/user-profile.fixture";

const request = {
  currentPassword: "CurrentTestPassword123!",

  newPassword: "NewTestPassword123!",

  confirmPassword: "NewTestPassword123!",
};

const response: ChangePasswordResponse = {
  passwordChanged: true,

  revokedSessions: 2,

  reauthenticationRequired: true,
};

const newSession = {
  ...loginFixture,

  session: {
    ...loginFixture.session,

    publicId: "770e8400-e29b-41d4-a716-446655440000",
  },
};

describe("change password service", () => {
  let store: ReturnType<typeof createAuthStore>;

  function setup(runExclusive?: ChangePasswordDependencies["runExclusive"]) {
    const api = {
      changePassword: vi.fn().mockResolvedValue(response),
    };

    const invalidateCsrfToken = vi.fn();

    const publish = vi.fn(() => true);

    const service = createChangePasswordService(
      store,

      api,

      {
        runExclusive:
          runExclusive ??
          (async <T>(operation: () => Promise<T>): Promise<T> => operation()),

        invalidateCsrfToken,

        publish,
      },
    );

    return {
      api,

      service,

      invalidateCsrfToken,

      publish,
    };
  }

  beforeEach(() => {
    store = createAuthStore();

    store.setAuthenticated(loginFixture);
  });

  afterEach(() => {
    store.clearSession();
  });

  it("should change password successfully", async () => {
    const { service } = setup();

    expect(await service.changePassword(request)).toEqual({
      status: "success",

      data: response,
    });
  });

  it("should clear the authenticated session after success", async () => {
    const { service } = setup();

    await service.changePassword(request);

    expect(store.getState()).toEqual({
      status: "anonymous",

      session: null,

      reason: "password-changed",
    });

    expect(store.getAccessToken()).toBeNull();
  });

  it("should publish the revoked session identity", async () => {
    const { service, publish } = setup();

    await service.changePassword(request);

    expect(publish).toHaveBeenCalledWith({
      type: "password-changed",

      sessionId: loginFixture.session.publicId,
    });
  });

  it("should forward the current access token", async () => {
    const { service, api } = setup();

    await service.changePassword(request);

    expect(api.changePassword).toHaveBeenCalledWith(
      request,

      loginFixture.accessToken,

      {
        signal: expect.any(AbortSignal),
      },
    );
  });

  it("should invalidate CSRF before the request", async () => {
    const { service, invalidateCsrfToken } = setup();

    await service.changePassword(request);

    expect(invalidateCsrfToken).toHaveBeenCalledTimes(1);
  });

  it("should reject an unauthenticated request", async () => {
    const { service, api } = setup();

    store.clearSession();

    expect(await service.changePassword(request)).toEqual({
      status: "not-ready",
    });

    expect(api.changePassword).not.toHaveBeenCalled();
  });

  it("should reject requests while refreshing", async () => {
    const { service, api } = setup();

    store.beginRefresh();

    expect(await service.changePassword(request)).toEqual({
      status: "not-ready",
    });

    expect(api.changePassword).not.toHaveBeenCalled();
  });

  it("should reject invalid request data", async () => {
    const { service, api } = setup();

    const result = await service.changePassword({
      ...request,

      newPassword: "short",

      confirmPassword: "short",
    });

    expect(result).toMatchObject({
      status: "failed",

      error: {
        kind: "validation",

        outcome: "rejected",
      },
    });

    expect(api.changePassword).not.toHaveBeenCalled();

    expect(store.getState().status).toBe("authenticated");
  });

  it("should reject duplicate requests", async () => {
    const { service, api } = setup();

    const pendingResponse = deferred<ChangePasswordResponse>();

    api.changePassword.mockReturnValue(pendingResponse.promise);

    const first = service.changePassword(request);

    expect(service.isChanging()).toBe(true);

    expect(await service.changePassword(request)).toEqual({
      status: "busy",
    });

    pendingResponse.resolve(response);

    await first;

    expect(service.isChanging()).toBe(false);
  });

  it("should reject an already cancelled request", async () => {
    const { service, api } = setup();

    const controller = new AbortController();

    controller.abort();

    expect(
      await service.changePassword(request, {
        signal: controller.signal,
      }),
    ).toEqual({
      status: "cancelled",
    });

    expect(api.changePassword).not.toHaveBeenCalled();
  });

  it("should cancel while waiting for the mutation lock", async () => {
    const lock = createAuthMutationLock(() => undefined);

    const held = deferred<void>();

    const occupying = lock.run(() => held.promise);

    const { service, api } = setup(lock.run);

    const controller = new AbortController();

    const pending = service.changePassword(request, {
      signal: controller.signal,
    });

    controller.abort();

    held.resolve(undefined);

    await occupying;

    expect(await pending).toEqual({
      status: "cancelled",
    });

    expect(api.changePassword).not.toHaveBeenCalled();

    expect(store.getState().status).toBe("authenticated");
  });

  it("should preserve session on incorrect current password", async () => {
    const { service, api, publish } = setup();

    api.changePassword.mockRejectedValue(
      new ApiError({
        kind: "http",

        status: 400,

        code: "INVALID_CURRENT_PASSWORD",

        message: "Invalid current password",
      }),
    );

    expect(await service.changePassword(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-current-password",

        outcome: "rejected",
      },
    });

    expect(store.getState().status).toBe("authenticated");

    expect(publish).not.toHaveBeenCalled();
  });

  it("should preserve session when rate limited", async () => {
    const { service, api } = setup();

    api.changePassword.mockRejectedValue(
      new ApiError({
        kind: "http",

        status: 429,

        code: "TOO_MANY_ATTEMPTS",

        message: "Too many attempts",

        retryAfterSeconds: 60,
      }),
    );

    expect(await service.changePassword(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "rate-limit",

        retryAfterSeconds: 60,
      },
    });

    expect(store.getState().status).toBe("authenticated");
  });

  it("should clear an unauthorized session", async () => {
    const { service, api } = setup();

    api.changePassword.mockRejectedValue(
      new ApiError({
        kind: "http",

        status: 401,

        code: "UNAUTHORIZED",

        message: "Unauthorized",
      }),
    );

    await service.changePassword(request);

    expect(store.getState()).toMatchObject({
      status: "anonymous",

      reason: "no-session",
    });
  });

  it("should require reauthentication on uncertain network failure", async () => {
    const { service, api, publish } = setup();

    api.changePassword.mockRejectedValue(
      new ApiError({
        kind: "network",

        code: "NETWORK_ERROR",

        message: "Network error",
      }),
    );

    expect(await service.changePassword(request)).toMatchObject({
      status: "failed",

      error: {
        outcome: "unknown",
      },
    });

    expect(store.getState()).toMatchObject({
      status: "anonymous",

      reason: "password-change-uncertain",
    });

    expect(publish).not.toHaveBeenCalled();
  });

  it("should treat an invalid response as uncertain", async () => {
    const { service, api } = setup();

    api.changePassword.mockResolvedValue({
      passwordChanged: true,

      revokedSessions: 0,

      reauthenticationRequired: true,
    });

    expect(await service.changePassword(request)).toMatchObject({
      status: "failed",

      error: {
        kind: "invalid-response",

        outcome: "unknown",
      },
    });
  });

  it("should not dispatch after the session changes while waiting", async () => {
    const lock = createAuthMutationLock(() => undefined);

    const held = deferred<void>();

    const occupying = lock.run(() => held.promise);

    const { service, api } = setup(lock.run);

    const pending = service.changePassword(request);

    store.setAuthenticated(newSession);

    held.resolve(undefined);

    await occupying;

    expect(await pending).toEqual({
      status: "session-changed",
    });

    expect(api.changePassword).not.toHaveBeenCalled();
  });

  it("should not clear a newer session after a delayed response", async () => {
    const { service, api, publish } = setup();

    const pendingResponse = deferred<ChangePasswordResponse>();

    api.changePassword.mockReturnValue(pendingResponse.promise);

    const pending = service.changePassword(request);

    store.setAuthenticated(newSession);

    pendingResponse.resolve(response);

    expect(await pending).toEqual({
      status: "session-changed",
    });

    expect(store.getSession()?.response.session.publicId).toBe(
      newSession.session.publicId,
    );

    expect(publish).toHaveBeenCalledWith({
      type: "password-changed",

      sessionId: loginFixture.session.publicId,
    });
  });

  it("should retain confirmed success if synchronization fails", async () => {
    const { service, publish } = setup();

    publish.mockImplementation(() => {
      throw new Error("Broadcast unavailable");
    });

    expect(await service.changePassword(request)).toEqual({
      status: "success",

      data: response,
    });

    expect(store.getState()).toMatchObject({
      status: "anonymous",

      reason: "password-changed",
    });
  });

  it("should require reauthentication when cancellation occurs after dispatch", async () => {
    const { service, api } = setup();

    const pendingResponse = deferred<ChangePasswordResponse>();

    api.changePassword.mockReturnValue(pendingResponse.promise);

    const controller = new AbortController();

    const pending = service.changePassword(request, {
      signal: controller.signal,
    });

    controller.abort();

    pendingResponse.reject(
      new ApiError({
        kind: "cancelled",

        code: "REQUEST_CANCELLED",

        message: "Cancelled",
      }),
    );

    expect(await pending).toMatchObject({
      status: "failed",

      error: {
        outcome: "unknown",
      },
    });

    expect(store.getState()).toMatchObject({
      status: "anonymous",

      reason: "password-change-uncertain",
    });
  });
});
