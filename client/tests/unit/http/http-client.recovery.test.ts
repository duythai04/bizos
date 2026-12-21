import { describe, expect, it, vi } from "vitest";

import { AxiosError } from "axios";

import type { AxiosAdapter } from "axios";

import { createHttpClient } from "../../../src/lib/http/http-client";

vi.mock("../../../src/lib/http/csrf", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../src/lib/http/csrf")>();

  return {
    ...actual,

    createCsrfTokenManager: () => ({
      getToken: async () => ({
        headerName: "X-XSRF-TOKEN",
        token: "test-csrf-token",
      }),

      invalidate: vi.fn(),
    }),
  };
});

const oldToken = "header.old.signature";

const newToken = "header.new.signature";

const timestamp = "2026-12-21T00:00:00Z";

function setup(
  firstStatus = 401,
  firstCode = "UNAUTHORIZED",
  retryStatus = 200,
) {
  const adapter = vi.fn<AxiosAdapter>(async (config) => {
    const authorization = config.headers.get("Authorization");

    const isRetry = authorization === `Bearer ${newToken}`;

    const status = isRetry ? retryStatus : firstStatus;

    const code = isRetry ? "UNAUTHORIZED" : firstCode;

    const response = {
      config,
      status,
      statusText: status === 200 ? "OK" : "Error",
      headers: {},

      data:
        status === 200
          ? {
              success: true,
              code: "SUCCESS",
              message: "Success",
              data: { recovered: true },
              timestamp,
            }
          : {
              success: false,
              code,
              message: "Request rejected",
              path: "/api/v1/users/me",
              errors: [],
              timestamp,
            },
    };

    if (status >= 400) {
      throw new AxiosError(
        "Request failed",

        "ERR_BAD_REQUEST",

        config,

        undefined,

        response,
      );
    }

    return response;
  });

  const client = createHttpClient({
    baseUrl: "/api/v1",
    timeout: 5000,
    adapter,
  });

  const recover = vi.fn(async (): Promise<string | null> => newToken);

  const canRetry = vi.fn((token: string) => token === newToken);

  const capture = vi.fn(() => ({
    recover,
    canRetry,
  }));

  client.setUnauthorizedRecovery(capture);

  const options = {
    accessToken: oldToken,
    recoverUnauthorized: true,
  };

  return {
    client,
    adapter,
    recover,
    canRetry,
    capture,
    options,
  };
}

describe("http client authentication recovery", () => {
  it("should retry get request with refreshed token", async () => {
    const { client, adapter, recover, options } = setup();

    const response = await client.get("/users/me", options);

    expect(response.success).toBe(true);

    expect(recover).toHaveBeenCalledTimes(1);

    expect(adapter).toHaveBeenCalledTimes(2);

    expect(adapter.mock.calls[0]![0].headers.get("Authorization")).toBe(
      `Bearer ${oldToken}`,
    );

    expect(adapter.mock.calls[1]![0].headers.get("Authorization")).toBe(
      `Bearer ${newToken}`,
    );
  });

  it("should not recover requests without opt-in", async () => {
    const { client, adapter, capture } = setup();

    await expect(
      client.get("/users/me", {
        accessToken: oldToken,
      }),
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(capture).not.toHaveBeenCalled();

    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("should not recover requests without access token", async () => {
    const { client, capture } = setup();

    await expect(
      client.get("/users/me", {
        recoverUnauthorized: true,
      }),
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(capture).not.toHaveBeenCalled();
  });

  it("should not replay post requests", async () => {
    const { client, capture, adapter, options } = setup();

    await expect(
      client.request({
        ...options,
        method: "POST",
        url: "/users/me",
        data: {},
      }),
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(capture).not.toHaveBeenCalled();

    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("should not recover invalid credentials", async () => {
    const { client, recover, options } = setup(401, "INVALID_CREDENTIALS");

    await expect(client.get("/users/me", options)).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });

    expect(recover).not.toHaveBeenCalled();
  });

  it("should not recover forbidden requests", async () => {
    const { client, recover, options } = setup(403, "ACCESS_DENIED");

    await expect(client.get("/users/me", options)).rejects.toMatchObject({
      status: 403,
    });

    expect(recover).not.toHaveBeenCalled();
  });

  it("should retry only once", async () => {
    const { client, adapter, recover, options } = setup(
      401,
      "UNAUTHORIZED",
      401,
    );

    await expect(client.get("/users/me", options)).rejects.toMatchObject({
      status: 401,
    });

    expect(recover).toHaveBeenCalledTimes(1);

    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it("should not retry failed recovery", async () => {
    const { client, adapter, recover, options } = setup();

    recover.mockResolvedValue(null);

    await expect(client.get("/users/me", options)).rejects.toMatchObject({
      status: 401,
    });

    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("should not retry when session changes", async () => {
    const { client, adapter, canRetry, options } = setup();

    canRetry.mockReturnValue(false);

    await expect(client.get("/users/me", options)).rejects.toMatchObject({
      status: 401,
    });

    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("should not retry cancelled requests", async () => {
    const { client, adapter, recover, options } = setup();

    const controller = new AbortController();

    recover.mockImplementation(async () => {
      controller.abort();

      return newToken;
    });

    await expect(
      client.get("/users/me", {
        ...options,
        signal: controller.signal,
      }),
    ).rejects.toMatchObject({
      code: "REQUEST_CANCELLED",
    });

    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("should not retry with the rejected token", async () => {
    const { client, adapter, recover, options } = setup();

    recover.mockResolvedValue(oldToken);

    await expect(client.get("/users/me", options)).rejects.toMatchObject({
      status: 401,
    });

    expect(adapter).toHaveBeenCalledTimes(1);
  });
});
