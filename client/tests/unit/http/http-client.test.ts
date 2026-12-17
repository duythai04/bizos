import { describe, expect, it, vi } from "vitest";

import { AxiosError, AxiosHeaders } from "axios";

import type { AxiosAdapter } from "axios";

import { createHttpClient } from "../../../src/lib/http/http-client";

function createSuccessResponse<T>(data: T) {
  return {
    success: true,
    code: "SUCCESS",
    message: "Request completed successfully",
    data,
    timestamp: "2026-12-17T12:00:00Z",
  };
}

function createTestClient(
  data: unknown = createSuccessResponse({
    id: "test-id",
  }),
) {
  const adapter = vi.fn<AxiosAdapter>(async (config) => ({
    data:
      config.url === "/auth/csrf"
        ? createSuccessResponse({
            headerName: "X-XSRF-TOKEN",
            token: "unit-test-csrf-token",
          })
        : data,

    status: 200,
    statusText: "OK",
    headers: new AxiosHeaders(),
    config,
  }));

  const client = createHttpClient({
    baseUrl: "/api/v1",
    timeout: 30_000,
    adapter,
  });

  return {
    client,
    adapter,
  };
}

describe("http client configuration", () => {
  it("should configure api base url", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/auth/csrf");

    expect(adapter.mock.calls[0][0].baseURL).toBe("/api/v1");
  });

  it("should configure request timeout", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/auth/csrf");

    expect(adapter.mock.calls[0][0].timeout).toBe(30_000);
  });

  it("should enable credentials", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/auth/csrf");

    expect(adapter.mock.calls[0][0].withCredentials).toBe(true);
  });

  it("should disable absolute urls", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/auth/csrf");

    expect(adapter.mock.calls[0][0].allowAbsoluteUrls).toBe(false);
  });

  it("should accept json response", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/auth/csrf");

    expect(adapter.mock.calls[0][0].headers.get("Accept")).toBe(
      "application/json",
    );
  });
});

describe("http client methods", () => {
  it("should execute get request", async () => {
    const { client, adapter } = createTestClient();

    const response = await client.get<{
      id: string;
    }>("/users/me");

    expect(response.success).toBe(true);
    expect(response.data.id).toBe("test-id");

    expect(adapter.mock.calls[0][0].method).toBe("get");
  });

  it("should execute post request", async () => {
    const { client, adapter } = createTestClient();

    await client.post("/auth/login", {
      email: "test@example.com",
      password: "unit-test-password",
    });

    const config = adapter.mock.lastCall![0];

    expect(config.method).toBe("post");

    expect(JSON.parse(config.data)).toEqual({
      email: "test@example.com",
      password: "unit-test-password",
    });
  });

  it("should execute put request", async () => {
    const { client, adapter } = createTestClient();

    await client.put("/users/profile", {
      fullName: "Test User",
    });

    expect(adapter).toHaveBeenCalledTimes(2);

    expect(adapter.mock.calls[0][0].url).toBe("/auth/csrf");

    expect(adapter.mock.lastCall![0].method).toBe("put");

    expect(adapter.mock.lastCall![0].url).toBe("/users/profile");
  });

  it("should execute patch request", async () => {
    const { client, adapter } = createTestClient();

    await client.patch("/users/profile", {
      fullName: "Updated User",
    });

    expect(adapter).toHaveBeenCalledTimes(2);

    expect(adapter.mock.calls[0][0].url).toBe("/auth/csrf");

    expect(adapter.mock.lastCall![0].method).toBe("patch");

    expect(adapter.mock.lastCall![0].url).toBe("/users/profile");
  });

  it("should execute delete request", async () => {
    const { client, adapter } = createTestClient();

    await client.delete("/auth/sessions/test-id");

    expect(adapter).toHaveBeenCalledTimes(2);

    expect(adapter.mock.calls[0][0].url).toBe("/auth/csrf");

    expect(adapter.mock.lastCall![0].method).toBe("delete");

    expect(adapter.mock.lastCall![0].url).toBe("/auth/sessions/test-id");
  });

  it("should forward query parameters", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/coffee/products", {
      params: {
        page: 0,
        size: 20,
      },
    });

    expect(adapter.mock.calls[0][0].params).toEqual({
      page: 0,
      size: 20,
    });
  });

  it("should forward abort signal", async () => {
    const { client, adapter } = createTestClient();

    const controller = new AbortController();

    await client.get("/users/me", {
      signal: controller.signal,
    });

    expect(adapter.mock.calls[0][0].signal).toBe(controller.signal);
  });
});

describe("http client security", () => {
  it("should reject external endpoint before sending", async () => {
    const { client, adapter } = createTestClient();

    await expect(client.get("https://external.example")).rejects.toMatchObject({
      code: "INVALID_REQUEST_URL",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject path traversal before sending", async () => {
    const { client, adapter } = createTestClient();

    await expect(client.get("/auth/../admin")).rejects.toMatchObject({
      code: "INVALID_REQUEST_URL",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject invalid api envelope", async () => {
    const { client } = createTestClient({
      unexpected: true,
    });

    await expect(client.get("/users/me")).rejects.toMatchObject({
      kind: "invalid-response",
      code: "INVALID_API_RESPONSE",
    });
  });

  it("should reject html response", async () => {
    const { client } = createTestClient("<html>Unexpected response</html>");

    await expect(client.get("/users/me")).rejects.toMatchObject({
      code: "INVALID_API_RESPONSE",
    });
  });

  it("should reject unsuccessful api envelope", async () => {
    const { client } = createTestClient({
      success: false,
      code: "INVALID_TOKEN",
      message: "Invalid token",
      path: "/api/v1/auth/verify-email",
      errors: [],
      timestamp: "2026-12-17T12:00:00Z",
    });

    await expect(client.post("/auth/verify-email")).rejects.toMatchObject({
      code: "INVALID_TOKEN",
    });
  });

  it("should normalize adapter network error", async () => {
    const client = createHttpClient({
      baseUrl: "/api/v1",
      timeout: 30_000,

      adapter: async () => {
        throw new AxiosError("Network Error", "ERR_NETWORK");
      },
    });

    await expect(client.get("/users/me")).rejects.toMatchObject({
      kind: "network",
      code: "NETWORK_ERROR",
    });
  });

  it("should cancel aborted request", async () => {
    const { client, adapter } = createTestClient();

    const controller = new AbortController();

    controller.abort();

    await expect(
      client.get("/users/me", {
        signal: controller.signal,
      }),
    ).rejects.toMatchObject({
      kind: "cancelled",
      code: "REQUEST_CANCELLED",
    });

    expect(adapter).not.toHaveBeenCalled();
  });
});
