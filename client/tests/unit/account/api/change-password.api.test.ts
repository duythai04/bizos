import { describe, expect, it, vi } from "vitest";

import { AxiosHeaders } from "axios";

import type { AxiosAdapter } from "axios";

import { ApiError } from "../../../../src/lib/http/api-error";

import { createHttpClient } from "../../../../src/lib/http/http-client";

import { createChangePasswordApi } from "../../../../src/features/core/account/api/change-password.api";

import { ACCOUNT_ENDPOINTS } from "../../../../src/features/core/account/api/account.endpoints";

import { loginFixture } from "../fixtures/user-profile.fixture";

const accessToken = loginFixture.accessToken;

const request = {
  currentPassword: "CurrentTestPassword123!",

  newPassword: "NewTestPassword123!",

  confirmPassword: "NewTestPassword123!",
};

const successResponse = {
  passwordChanged: true,

  revokedSessions: 2,

  reauthenticationRequired: true,
};

interface TestApiOptions {
  data?: unknown;

  code?: string;

  error?: ApiError;
}

function createTestApi(options: TestApiOptions = {}) {
  const adapter = vi.fn<AxiosAdapter>(async (config) => {
    const csrfRequest = config.url === "/auth/csrf";

    if (!csrfRequest && options.error) {
      throw options.error;
    }

    return {
      status: 200,

      statusText: "OK",

      headers: new AxiosHeaders(),

      config,

      data: {
        success: true,

        code: csrfRequest ? "SUCCESS" : (options.code ?? "PASSWORD_CHANGED"),

        message: "Success",

        timestamp: "2026-12-22T08:00:00Z",

        data: csrfRequest
          ? {
              headerName: "X-XSRF-TOKEN",

              token: "test-csrf-token",
            }
          : options.data === undefined
            ? successResponse
            : options.data,
      },
    };
  });

  const client = createHttpClient({
    baseUrl: "/api/v1",

    timeout: 30_000,

    adapter,
  });

  return {
    api: createChangePasswordApi(client),

    adapter,

    client,
  };
}

describe("change password api", () => {
  it("should change password successfully", async () => {
    const { api } = createTestApi();

    const response = await api.changePassword(
      request,

      accessToken,
    );

    expect(response).toEqual(successResponse);
  });

  it("should use the correct HTTP method and endpoint", async () => {
    const { api, adapter } = createTestApi();

    await api.changePassword(request, accessToken);

    const config = adapter.mock.lastCall![0];

    expect(config.method).toBe("post");

    expect(config.url).toBe(ACCOUNT_ENDPOINTS.changePassword);

    expect(config.url).toBe("/auth/change-password");
  });

  it("should obtain the CSRF token before mutation", async () => {
    const { api, adapter } = createTestApi();

    await api.changePassword(request, accessToken);

    expect(adapter.mock.calls[0][0].url).toBe("/auth/csrf");

    expect(adapter.mock.calls[1][0].url).toBe(ACCOUNT_ENDPOINTS.changePassword);
  });

  it("should attach authorization and CSRF headers", async () => {
    const { api, adapter } = createTestApi();

    await api.changePassword(request, accessToken);

    const config = adapter.mock.lastCall![0];

    expect(config.headers.get("Authorization")).toBe(`Bearer ${accessToken}`);

    expect(config.headers.get("X-XSRF-TOKEN")).toBe("test-csrf-token");
  });

  it("should send the correct request body", async () => {
    const { api, adapter } = createTestApi();

    await api.changePassword(request, accessToken);

    expect(JSON.parse(adapter.mock.lastCall![0].data)).toEqual(request);
  });

  it("should preserve password whitespace", async () => {
    const { api, adapter } = createTestApi();

    const data = {
      currentPassword: "  CurrentPassword123!  ",

      newPassword: "  NewPassword123!  ",

      confirmPassword: "  NewPassword123!  ",
    };

    await api.changePassword(data, accessToken);

    expect(JSON.parse(adapter.mock.lastCall![0].data)).toEqual(data);
  });

  it("should remove unauthorized request fields", async () => {
    const { api, adapter } = createTestApi();

    const unsafeRequest = {
      ...request,

      userPublicId: "another-user",

      sessionPublicId: "another-session",
    };

    await api.changePassword(
      unsafeRequest,

      accessToken,
    );

    expect(JSON.parse(adapter.mock.lastCall![0].data)).toEqual(request);
  });

  it("should reject invalid password before a network request", async () => {
    const { api, adapter } = createTestApi();

    await expect(
      api.changePassword(
        {
          ...request,

          newPassword: "short",

          confirmPassword: "short",
        },

        accessToken,
      ),
    ).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject password mismatch before a network request", async () => {
    const { api, adapter } = createTestApi();

    await expect(
      api.changePassword(
        {
          ...request,

          confirmPassword: "DifferentPassword123!",
        },

        accessToken,
      ),
    ).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject unchanged password before a network request", async () => {
    const { api, adapter } = createTestApi();

    await expect(
      api.changePassword(
        {
          currentPassword: request.currentPassword,

          newPassword: request.currentPassword,

          confirmPassword: request.currentPassword,
        },

        accessToken,
      ),
    ).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject a malformed response", async () => {
    const { api } = createTestApi({
      data: {},
    });

    await expect(
      api.changePassword(request, accessToken),
    ).rejects.toMatchObject({
      kind: "invalid-response",

      code: "INVALID_CHANGE_PASSWORD_RESPONSE",
    });
  });

  it("should reject an unexpected response code", async () => {
    const { api } = createTestApi({
      code: "SUCCESS",
    });

    await expect(
      api.changePassword(request, accessToken),
    ).rejects.toMatchObject({
      kind: "invalid-response",

      code: "INVALID_CHANGE_PASSWORD_RESPONSE",
    });
  });

  it("should reject a response without reauthentication", async () => {
    const { api } = createTestApi({
      data: {
        ...successResponse,

        reauthenticationRequired: false,
      },
    });

    await expect(
      api.changePassword(request, accessToken),
    ).rejects.toMatchObject({
      code: "INVALID_CHANGE_PASSWORD_RESPONSE",
    });
  });

  it("should forward the abort signal", async () => {
    const { api, adapter } = createTestApi();

    const controller = new AbortController();

    await api.changePassword(
      request,

      accessToken,

      {
        signal: controller.signal,
      },
    );

    expect(adapter.mock.lastCall![0].signal).toBe(controller.signal);
  });

  it("should reject an already aborted request", async () => {
    const { api, adapter } = createTestApi();

    const controller = new AbortController();

    controller.abort();

    await expect(
      api.changePassword(
        request,

        accessToken,

        {
          signal: controller.signal,
        },
      ),
    ).rejects.toMatchObject({
      kind: "cancelled",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should preserve invalid current password errors", async () => {
    const { api } = createTestApi({
      error: new ApiError({
        kind: "http",

        status: 400,

        code: "INVALID_CURRENT_PASSWORD",

        message: "Invalid current password",
      }),
    });

    await expect(
      api.changePassword(request, accessToken),
    ).rejects.toMatchObject({
      status: 400,

      code: "INVALID_CURRENT_PASSWORD",
    });
  });

  it("should preserve rate limit errors", async () => {
    const { api } = createTestApi({
      error: new ApiError({
        kind: "http",

        status: 429,

        code: "TOO_MANY_ATTEMPTS",

        message: "Too many attempts",

        retryAfterSeconds: 60,
      }),
    });

    await expect(
      api.changePassword(request, accessToken),
    ).rejects.toMatchObject({
      status: 429,

      code: "TOO_MANY_ATTEMPTS",

      retryAfterSeconds: 60,
    });
  });

  it("should not automatically replay unauthorized mutation", async () => {
    const { api, adapter, client } = createTestApi({
      error: new ApiError({
        kind: "http",

        status: 401,

        code: "UNAUTHORIZED",

        message: "Unauthorized",
      }),
    });

    const recovery = vi.fn(() => null);

    client.setUnauthorizedRecovery(recovery);

    await expect(
      api.changePassword(request, accessToken),
    ).rejects.toMatchObject({
      status: 401,

      code: "UNAUTHORIZED",
    });

    const mutationCalls = adapter.mock.calls.filter(
      ([config]) => config.url === ACCOUNT_ENDPOINTS.changePassword,
    );

    expect(mutationCalls).toHaveLength(1);

    expect(recovery).not.toHaveBeenCalled();
  });

  it("should reject invalid bearer authorization", async () => {
    const { api, adapter } = createTestApi();

    await expect(
      api.changePassword(
        request,

        "invalid token",
      ),
    ).rejects.toBeInstanceOf(ApiError);

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should invalidate cached CSRF tokens after mutation", async () => {
    const { api, adapter } = createTestApi();

    await api.changePassword(request, accessToken);

    await api.changePassword(request, accessToken);

    const csrfRequests = adapter.mock.calls.filter(
      ([config]) => config.url === "/auth/csrf",
    );

    expect(csrfRequests).toHaveLength(2);
  });

  it("should invalidate cached CSRF tokens after failure", async () => {
    const { api, adapter } = createTestApi({
      error: new ApiError({
        kind: "http",

        status: 400,

        code: "INVALID_CURRENT_PASSWORD",

        message: "Invalid current password",
      }),
    });

    await expect(
      api.changePassword(request, accessToken),
    ).rejects.toBeInstanceOf(ApiError);

    await expect(
      api.changePassword(request, accessToken),
    ).rejects.toBeInstanceOf(ApiError);

    const csrfRequests = adapter.mock.calls.filter(
      ([config]) => config.url === "/auth/csrf",
    );

    expect(csrfRequests).toHaveLength(2);
  });
});
