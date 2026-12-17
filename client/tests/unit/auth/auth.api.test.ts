import { describe, expect, it, vi } from "vitest";

import { AxiosHeaders } from "axios";

import type { AxiosAdapter } from "axios";

import { createHttpClient } from "../../../src/lib/http/http-client";

import { createAuthApi } from "../../../src/features/core/auth/api";

const publicId = "550e8400-e29b-41d4-a716-446655440000";

const timestamp = "2026-12-17T12:00:00Z";

const accessToken = "header.payload.signature";

const user = {
  publicId,
  fullName: "Test User",
  email: "test@bizos.local",
  avatarUrl: null,
  status: "ACTIVE",
  emailVerified: true,
};

const tokenResponse = {
  accessToken,
  tokenType: "Bearer",
  expiresIn: 900,
};

function createTestApi(data: unknown) {
  const adapter = vi.fn<AxiosAdapter>(async (config) => ({
    status: 200,
    statusText: "OK",
    headers: new AxiosHeaders(),
    config,
    data: {
      success: true,
      code: "SUCCESS",
      message: "Success",
      timestamp,
      data:
        config.url === "/auth/csrf"
          ? {
              headerName: "X-XSRF-TOKEN",
              token: "test-csrf-token",
            }
          : data,
    },
  }));

  const client = createHttpClient({
    baseUrl: "/api/v1",
    timeout: 30_000,
    adapter,
  });

  return {
    api: createAuthApi(client),
    adapter,
  };
}

describe("authentication api service", () => {
  it("should fetch csrf token", async () => {
    const { api, adapter } = createTestApi({});

    const result = await api.getCsrf();

    expect(result.headerName).toBe("X-XSRF-TOKEN");

    expect(adapter.mock.lastCall![0].url).toBe("/auth/csrf");
  });

  it("should register user", async () => {
    const { api, adapter } = createTestApi({
      publicId,
      fullName: user.fullName,
      email: user.email,
      status: "PENDING_VERIFICATION",
      emailVerified: false,
      createdAt: timestamp,
    });

    const request = {
      fullName: user.fullName,
      email: user.email,
      password: "UnitTestPassword123!",
      confirmPassword: "UnitTestPassword123!",
    };

    const result = await api.register(request);

    expect(result.publicId).toBe(publicId);

    const config = adapter.mock.lastCall![0];

    expect(config.method).toBe("post");
    expect(config.url).toBe("/auth/register");

    expect(JSON.parse(config.data)).toEqual(request);
  });

  it("should verify email", async () => {
    const { api, adapter } = createTestApi({
      emailVerified: true,
      status: "ACTIVE",
    });

    const result = await api.verifyEmail({
      token: "a".repeat(43),
    });

    expect(result.emailVerified).toBe(true);

    expect(adapter.mock.lastCall![0].url).toBe("/auth/verify-email");
  });

  it("should resend verification email", async () => {
    const { api, adapter } = createTestApi({
      accepted: true,
    });

    const result = await api.resendVerification({
      email: user.email,
    });

    expect(result.accepted).toBe(true);

    expect(adapter.mock.lastCall![0].url).toBe("/auth/resend-verification");
  });

  it("should login user", async () => {
    const { api, adapter } = createTestApi({
      ...tokenResponse,
      user,
      session: {
        publicId,
        expiresAt: timestamp,
      },
    });

    const result = await api.login({
      email: user.email,
      password: "UnitTestPassword123!",
    });

    expect(result.accessToken).toBe(accessToken);

    expect(adapter.mock.lastCall![0].url).toBe("/auth/login");
  });

  it("should refresh access token without request body", async () => {
    const { api, adapter } = createTestApi({
      ...tokenResponse,
      expiresAt: timestamp,
    });

    const result = await api.refresh();

    const config = adapter.mock.lastCall![0];

    expect(result.accessToken).toBe(accessToken);

    expect(config.url).toBe("/auth/refresh");
    expect(config.data).toBeUndefined();

    expect(config.withCredentials).toBe(true);
  });

  it("should request password reset", async () => {
    const { api, adapter } = createTestApi({
      accepted: true,
    });

    const result = await api.forgotPassword({
      email: user.email,
    });

    expect(result.accepted).toBe(true);

    expect(adapter.mock.lastCall![0].url).toBe("/auth/forgot-password");
  });

  it("should reset password", async () => {
    const { api, adapter } = createTestApi({
      passwordReset: true,
    });

    const result = await api.resetPassword({
      token: "a".repeat(43),
      password: "NewUnitTestPassword123!",
      confirmPassword: "NewUnitTestPassword123!",
    });

    expect(result.passwordReset).toBe(true);

    expect(adapter.mock.lastCall![0].url).toBe("/auth/reset-password");
  });

  it("should logout current session", async () => {
    const { api, adapter } = createTestApi({
      loggedOut: true,
    });

    const result = await api.logout(accessToken);

    expect(result.loggedOut).toBe(true);

    const config = adapter.mock.lastCall![0];

    expect(config.url).toBe("/auth/logout");

    expect(config.headers.get("Authorization")).toBe(`Bearer ${accessToken}`);
  });

  it("should logout all sessions", async () => {
    const { api, adapter } = createTestApi({
      revokedSessions: 3,
    });

    const result = await api.logoutAll(accessToken);

    expect(result.revokedSessions).toBe(3);

    expect(adapter.mock.lastCall![0].url).toBe("/auth/logout-all");
  });

  it("should fetch user sessions", async () => {
    const { api, adapter } = createTestApi([]);

    const result = await api.getSessions(accessToken);

    expect(result).toEqual([]);

    expect(adapter.mock.lastCall![0].url).toBe("/auth/sessions");
  });

  it("should revoke user session", async () => {
    const { api, adapter } = createTestApi({
      publicId,
      revoked: true,
      current: false,
    });

    const result = await api.revokeSession(publicId, accessToken);

    expect(result.revoked).toBe(true);

    const config = adapter.mock.lastCall![0];

    expect(config.method).toBe("delete");

    expect(config.url).toBe(`/auth/sessions/${publicId}`);
  });

  it("should fetch current user", async () => {
    const { api, adapter } = createTestApi({
      ...user,
      phoneNumber: null,
      createdAt: timestamp,
      lastLoginAt: timestamp,
    });

    const result = await api.getCurrentUser(accessToken);

    expect(result.publicId).toBe(publicId);

    expect(adapter.mock.lastCall![0].url).toBe("/users/me");
  });

  it("should reject invalid authentication response", async () => {
    const { api } = createTestApi({
      accessToken: null,
    });

    await expect(
      api.login({
        email: user.email,
        password: "UnitTestPassword123!",
      }),
    ).rejects.toMatchObject({
      kind: "invalid-response",
      code: "INVALID_AUTH_RESPONSE",
    });
  });

  it("should reject invalid session public id", async () => {
    const { api, adapter } = createTestApi({});

    await expect(
      api.revokeSession("invalid-id", accessToken),
    ).rejects.toMatchObject({
      code: "INVALID_SESSION_ID",
    });

    expect(adapter).not.toHaveBeenCalled();
  });

  it("should forward abort signal", async () => {
    const { api, adapter } = createTestApi({
      ...user,
      phoneNumber: null,
      createdAt: timestamp,
      lastLoginAt: timestamp,
    });

    const controller = new AbortController();

    await api.getCurrentUser(accessToken, {
      signal: controller.signal,
    });

    expect(adapter.mock.lastCall![0].signal).toBe(controller.signal);
  });
});
