import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { AxiosHeaders } from "axios";

import type { AxiosAdapter } from "axios";

import {
  createHttpClient,
} from "../../../src/lib/http/http-client";

import {
  createBearerAuthorization,
} from "../../../src/lib/http/http-security";

const accessToken = "header.payload.signature";

function createTestClient() {
  const adapter = vi.fn<AxiosAdapter>(
    async (config) => ({
      status: 200,
      statusText: "OK",
      headers: new AxiosHeaders(),
      config,
      data: {
        success: true,
        code: "SUCCESS",
        message: "Success",
        timestamp: "2026-12-17T12:00:00Z",
        data:
          config.url === "/auth/csrf"
            ? {
                headerName: "X-XSRF-TOKEN",
                token: "test-csrf-token",
              }
            : {},
      },
    }),
  );

  const client = createHttpClient({
    baseUrl: "/api/v1",
    timeout: 30_000,
    adapter,
  });

  return { client, adapter };
}

describe("bearer authorization validation", () => {
  it("should create bearer authorization", () => {
    expect(
      createBearerAuthorization(accessToken),
    ).toBe(`Bearer ${accessToken}`);
  });

  it.each([
    "",
    "invalid-token",
    "Bearer header.payload.signature",
    "header.payload",
    "header.payload.signature.extra",
    "header.payload.signature\n",
    "header.payload.signature\r\n",
    "header.pay load.signature",
    "a".repeat(8193),
  ])("should reject invalid token", (token) => {
    expect(() =>
      createBearerAuthorization(token),
    ).toThrow();
  });
});

describe("http client authorization", () => {
  it("should attach authorization to get", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/users/me", {
      accessToken,
    });

    expect(
      adapter.mock.lastCall![0].headers.get(
        "Authorization",
      ),
    ).toBe(`Bearer ${accessToken}`);
  });

  it("should attach csrf and authorization to post", async () => {
    const { client, adapter } = createTestClient();

    await client.post("/auth/logout", undefined, {
      accessToken,
    });

    const headers =
      adapter.mock.lastCall![0].headers;

    expect(headers.get("Authorization")).toBe(
      `Bearer ${accessToken}`,
    );

    expect(headers.get("X-XSRF-TOKEN")).toBe(
      "test-csrf-token",
    );
  });

  it("should not send authorization to csrf endpoint", async () => {
    const { client, adapter } = createTestClient();

    await client.post("/auth/logout", undefined, {
      accessToken,
    });

    const csrfRequest = adapter.mock.calls[0][0];

    expect(csrfRequest.url).toBe("/auth/csrf");

    expect(
      csrfRequest.headers.has("Authorization"),
    ).toBe(false);
  });

  it("should omit authorization for public requests", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/health");

    expect(
      adapter.mock.lastCall![0].headers.has(
        "Authorization",
      ),
    ).toBe(false);
  });

  it("should reject invalid token before network request", async () => {
    const { client, adapter } = createTestClient();

    await expect(
      client.get("/users/me", {
        accessToken: "invalid",
      }),
    ).rejects.toMatchObject({
      code: "INVALID_ACCESS_TOKEN",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject external endpoint", async () => {
    const { client, adapter } = createTestClient();

    await expect(
      client.get("https://external.example", {
        accessToken,
      }),
    ).rejects.toMatchObject({
      code: "INVALID_REQUEST_URL",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should not persist authorization across requests", async () => {
    const { client, adapter } = createTestClient();

    await client.get("/users/me", {
      accessToken,
    });

    await client.get("/health");

    expect(
      adapter.mock.lastCall![0].headers.has(
        "Authorization",
      ),
    ).toBe(false);
  });
});