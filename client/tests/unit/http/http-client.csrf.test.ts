import { describe, expect, it, vi } from "vitest";

import { AxiosError, AxiosHeaders } from "axios";

import type { AxiosAdapter, InternalAxiosRequestConfig } from "axios";

import { createHttpClient } from "../../../src/lib/http/http-client";

function success<T>(data: T) {
  return {
    success: true,
    code: "SUCCESS",
    message: "Success",
    data,
    timestamp: "2026-12-17T12:00:00Z",
  };
}

function csrfError(
  config: InternalAxiosRequestConfig,
  code = "INVALID_CSRF_TOKEN",
) {
  return new AxiosError("Forbidden", "ERR_BAD_REQUEST", config, undefined, {
    status: 403,
    statusText: "Forbidden",
    headers: new AxiosHeaders(),
    config,

    data: {
      success: false,
      code,
      message: "Forbidden",
      path: config.url ?? "",
      errors: [],
      timestamp: "2026-12-17T12:00:00Z",
    },
  });
}

function createTestClient(
  options: {
    invalidCsrfOnce?: boolean;
    accessDenied?: boolean;
    invalidTokenResponse?: boolean;
  } = {},
) {
  let csrfRequests = 0;

  let mutationRequests = 0;

  const adapter = vi.fn<AxiosAdapter>(async (config) => {
    if (config.url === "/auth/csrf") {
      csrfRequests += 1;

      return {
        status: 200,
        statusText: "OK",
        headers: new AxiosHeaders(),
        config,

        data: success(
          options.invalidTokenResponse
            ? {}
            : {
                headerName: "X-XSRF-TOKEN",
                token: `csrf-token-${csrfRequests}`,
              },
        ),
      };
    }

    if (config.method !== "get") {
      mutationRequests += 1;

      if (options.invalidCsrfOnce && mutationRequests === 1) {
        throw csrfError(config);
      }

      if (options.accessDenied) {
        throw csrfError(config, "ACCESS_DENIED");
      }
    }

    return {
      status: 200,
      statusText: "OK",
      headers: new AxiosHeaders(),
      config,
      data: success({ accepted: true }),
    };
  });

  const client = createHttpClient({
    baseUrl: "/api/v1",
    timeout: 30_000,
    adapter,
  });

  return {
    client,
    adapter,
    getCsrfRequests: () => csrfRequests,
    getMutationRequests: () => mutationRequests,
  };
}

describe("http client csrf integration", () => {
  it("should not fetch csrf for get request", async () => {
    const test = createTestClient();

    await test.client.get("/health");

    expect(test.getCsrfRequests()).toBe(0);
  });

  it("should not attach csrf header to get", async () => {
    const test = createTestClient();

    await test.client.get("/health");

    const config = test.adapter.mock.lastCall![0];

    expect(config.headers.get("X-XSRF-TOKEN")).toBeUndefined();
  });

  it("should fetch csrf before post", async () => {
    const test = createTestClient();

    await test.client.post("/auth/register", {});

    expect(test.adapter.mock.calls[0][0].url).toBe("/auth/csrf");

    expect(test.adapter.mock.calls[1][0].url).toBe("/auth/register");
  });

  it("should attach csrf header to post", async () => {
    const test = createTestClient();

    await test.client.post("/auth/register", {});

    expect(test.adapter.mock.lastCall![0].headers.get("X-XSRF-TOKEN")).toBe(
      "csrf-token-1",
    );
  });

  it("should attach csrf header to put", async () => {
    const test = createTestClient();

    await test.client.put("/users/profile", {});

    expect(test.adapter.mock.lastCall![0].headers.get("X-XSRF-TOKEN")).toBe(
      "csrf-token-1",
    );
  });

  it("should attach csrf header to patch", async () => {
    const test = createTestClient();

    await test.client.patch("/users/profile", {});

    expect(test.adapter.mock.lastCall![0].headers.get("X-XSRF-TOKEN")).toBe(
      "csrf-token-1",
    );
  });

  it("should attach csrf header to delete", async () => {
    const test = createTestClient();

    await test.client.delete("/auth/sessions/test-id");

    expect(test.adapter.mock.lastCall![0].headers.get("X-XSRF-TOKEN")).toBe(
      "csrf-token-1",
    );
  });

  it("should reuse csrf token", async () => {
    const test = createTestClient();

    await test.client.post("/coffee/products", {});

    await test.client.post("/coffee/orders", {});

    expect(test.getCsrfRequests()).toBe(1);
  });

  it("should deduplicate concurrent csrf requests", async () => {
    const test = createTestClient();

    await Promise.all([
      test.client.post("/coffee/products", {}),
      test.client.post("/coffee/orders", {}),
      test.client.post("/coffee/customers", {}),
    ]);

    expect(test.getCsrfRequests()).toBe(1);

    expect(test.getMutationRequests()).toBe(3);
  });

  it.each([
    "/auth/login",
    "/auth/refresh",
    "/auth/logout",
    "/auth/logout-all",
    "/auth/reset-password",
  ])("should invalidate csrf after %s", async (url) => {
    const test = createTestClient();

    await test.client.post(url, {});

    await test.client.post("/coffee/products", {});

    expect(test.getCsrfRequests()).toBe(2);
  });

  it("should invalidate csrf after csrf error", async () => {
    const test = createTestClient({
      invalidCsrfOnce: true,
    });

    await expect(
      test.client.post("/coffee/products", {}),
    ).rejects.toMatchObject({
      status: 403,
      code: "INVALID_CSRF_TOKEN",
    });

    await test.client.post("/coffee/products", {});

    expect(test.getCsrfRequests()).toBe(2);
  });

  it("should not automatically replay failed mutation", async () => {
    const test = createTestClient({
      invalidCsrfOnce: true,
    });

    await expect(test.client.post("/coffee/orders", {})).rejects.toMatchObject({
      code: "INVALID_CSRF_TOKEN",
    });

    expect(test.getMutationRequests()).toBe(1);
  });

  it("should preserve csrf after access denied", async () => {
    const test = createTestClient({
      accessDenied: true,
    });

    await expect(test.client.post("/coffee/orders", {})).rejects.toMatchObject({
      code: "ACCESS_DENIED",
    });

    await expect(test.client.post("/coffee/orders", {})).rejects.toMatchObject({
      code: "ACCESS_DENIED",
    });

    expect(test.getCsrfRequests()).toBe(1);
  });

  it("should reject invalid csrf response", async () => {
    const test = createTestClient({
      invalidTokenResponse: true,
    });

    await expect(test.client.post("/auth/register", {})).rejects.toMatchObject({
      code: "INVALID_CSRF_RESPONSE",
    });

    expect(test.getMutationRequests()).toBe(0);
  });

  it("should support manual invalidation", async () => {
    const test = createTestClient();

    await test.client.post("/coffee/products", {});

    test.client.invalidateCsrfToken();

    await test.client.post("/coffee/products", {});

    expect(test.getCsrfRequests()).toBe(2);
  });

  it("should reject external endpoint before csrf fetch", async () => {
    const test = createTestClient();

    await expect(
      test.client.post("https://external.example", {}),
    ).rejects.toMatchObject({
      code: "INVALID_REQUEST_URL",
    });

    expect(test.adapter).not.toHaveBeenCalled();
  });

  it("should not fetch csrf for aborted request", async () => {
    const test = createTestClient();

    const controller = new AbortController();

    controller.abort();

    await expect(
      test.client.post(
        "/auth/register",
        {},
        {
          signal: controller.signal,
        },
      ),
    ).rejects.toMatchObject({
      code: "REQUEST_CANCELLED",
    });

    expect(test.adapter).not.toHaveBeenCalled();
  });
});
