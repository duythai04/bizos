import { describe, expect, it, vi } from "vitest";

import { AxiosHeaders } from "axios";

import type { AxiosAdapter } from "axios";

import { ApiError } from "../../../../src/lib/http/api-error";

import { createHttpClient } from "../../../../src/lib/http/http-client";

import { createAccountApi } from "../../../../src/features/core/account/api/account.api";

import { ACCOUNT_ENDPOINTS } from "../../../../src/features/core/account/api/account.endpoints";

import { profileFixture, loginFixture } from "../fixtures/user-profile.fixture";

const accessToken = loginFixture.accessToken;

const request = {
  fullName: "Lường Duy Thái",

  phoneNumber: "0912345678",
};

const updatedProfile = {
  ...profileFixture,

  ...request,
};

interface TestApiOptions {
  data?: unknown;

  code?: string;

  unauthorized?: boolean;
}

function createTestApi(options: TestApiOptions = {}) {
  const adapter = vi.fn<AxiosAdapter>(async (config) => {
    const csrfRequest = config.url === "/auth/csrf";

    if (!csrfRequest && options.unauthorized) {
      throw new ApiError({
        kind: "http",

        code: "UNAUTHORIZED",

        status: 401,

        message: "Unauthorized",
      });
    }

    return {
      status: 200,

      statusText: "OK",

      headers: new AxiosHeaders(),

      config,

      data: {
        success: true,

        code: csrfRequest ? "SUCCESS" : (options.code ?? "PROFILE_UPDATED"),

        message: "Success",

        timestamp: "2026-12-21T08:00:00Z",

        data: csrfRequest
          ? {
              headerName: "X-XSRF-TOKEN",

              token: "test-csrf-token",
            }
          : options.data === undefined
            ? updatedProfile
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
    api: createAccountApi(client),

    adapter,

    client,
  };
}

describe("account api service", () => {
  it("should update user profile", async () => {
    const { api } = createTestApi();

    const response = await api.updateProfile(request, accessToken);

    expect(response).toEqual(updatedProfile);
  });

  it("should use correct http method and endpoint", async () => {
    const { api, adapter } = createTestApi();

    await api.updateProfile(request, accessToken);

    const config = adapter.mock.lastCall![0];

    expect(config.method).toBe("put");

    expect(config.url).toBe(ACCOUNT_ENDPOINTS.updateProfile);

    expect(adapter.mock.calls[0][0].url).toBe("/auth/csrf");
  });

  it("should attach bearer authorization and csrf headers", async () => {
    const { api, adapter } = createTestApi();

    await api.updateProfile(request, accessToken);

    const config = adapter.mock.lastCall![0];

    expect(config.headers.get("Authorization")).toBe(`Bearer ${accessToken}`);

    expect(config.headers.get("X-XSRF-TOKEN")).toBe("test-csrf-token");
  });

  it("should send normalized request body", async () => {
    const { api, adapter } = createTestApi();

    await api.updateProfile(
      {
        fullName: "  Lường Duy Thái  ",

        phoneNumber: " 0912345678 ",
      },
      accessToken,
    );

    const config = adapter.mock.lastCall![0];

    expect(JSON.parse(config.data)).toEqual(request);
  });

  it("should send null when removing phone number", async () => {
    const { api, adapter } = createTestApi({
      data: {
        ...updatedProfile,

        phoneNumber: null,
      },
    });

    await api.updateProfile(
      {
        fullName: request.fullName,

        phoneNumber: null,
      },
      accessToken,
    );

    expect(JSON.parse(adapter.mock.lastCall![0].data)).toEqual({
      fullName: request.fullName,

      phoneNumber: null,
    });
  });

  it("should remove unauthorized request fields", async () => {
    const { api, adapter } = createTestApi();

    const unsafeRequest = {
      ...request,

      email: "another@bizos.local",

      status: "ACTIVE",

      avatarUrl: "https://example.com/avatar.png",
    };

    await api.updateProfile(unsafeRequest, accessToken);

    expect(JSON.parse(adapter.mock.lastCall![0].data)).toEqual(request);
  });

  it("should reject invalid full name before network request", async () => {
    const { api, adapter } = createTestApi();

    await expect(
      api.updateProfile(
        {
          ...request,

          fullName: "",
        },
        accessToken,
      ),
    ).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject invalid phone before network request", async () => {
    const { api, adapter } = createTestApi();

    await expect(
      api.updateProfile(
        {
          ...request,

          phoneNumber: "invalid-phone",
        },
        accessToken,
      ),
    ).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject malformed profile response", async () => {
    const { api } = createTestApi({
      data: {},
    });

    await expect(api.updateProfile(request, accessToken)).rejects.toMatchObject(
      {
        kind: "invalid-response",

        code: "INVALID_PROFILE_RESPONSE",
      },
    );
  });

  it("should reject unexpected response code", async () => {
    const { api } = createTestApi({
      code: "SUCCESS",
    });

    await expect(api.updateProfile(request, accessToken)).rejects.toMatchObject(
      {
        kind: "invalid-response",

        code: "INVALID_PROFILE_RESPONSE",
      },
    );
  });

  it("should reject mismatched full name response", async () => {
    const { api } = createTestApi({
      data: {
        ...updatedProfile,

        fullName: "Unexpected Name",
      },
    });

    await expect(api.updateProfile(request, accessToken)).rejects.toMatchObject(
      {
        code: "INVALID_PROFILE_RESPONSE",
      },
    );
  });

  it("should reject mismatched phone response", async () => {
    const { api } = createTestApi({
      data: {
        ...updatedProfile,

        phoneNumber: null,
      },
    });

    await expect(api.updateProfile(request, accessToken)).rejects.toMatchObject(
      {
        code: "INVALID_PROFILE_RESPONSE",
      },
    );
  });

  it("should forward abort signal", async () => {
    const { api, adapter } = createTestApi();

    const controller = new AbortController();

    await api.updateProfile(
      request,

      accessToken,

      {
        signal: controller.signal,
      },
    );

    expect(adapter.mock.lastCall![0].signal).toBe(controller.signal);
  });

  it("should reject already aborted request", async () => {
    const { api, adapter } = createTestApi();

    const controller = new AbortController();

    controller.abort();

    await expect(
      api.updateProfile(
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

  it("should not automatically replay unauthorized update", async () => {
    const { api, adapter, client } = createTestApi({
      unauthorized: true,
    });

    const recovery = vi.fn(() => null);

    client.setUnauthorizedRecovery(recovery);

    await expect(api.updateProfile(request, accessToken)).rejects.toMatchObject(
      {
        status: 401,

        code: "UNAUTHORIZED",
      },
    );

    const mutationCalls = adapter.mock.calls.filter(
      ([config]) => config.url === ACCOUNT_ENDPOINTS.updateProfile,
    );

    expect(mutationCalls).toHaveLength(1);

    expect(recovery).not.toHaveBeenCalled();
  });

  it("should reject invalid bearer authorization", async () => {
    const { api, adapter } = createTestApi();

    await expect(
      api.updateProfile(request, "invalid token"),
    ).rejects.toBeInstanceOf(ApiError);

    expect(adapter).not.toHaveBeenCalled();
  });
});
