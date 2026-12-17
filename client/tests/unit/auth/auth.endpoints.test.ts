import { describe, expect, it } from "vitest";

import { AUTH_ENDPOINTS } from "../../../src/features/core/auth/api/auth.endpoints";

describe("authentication endpoints", () => {
  it("should define csrf endpoint", () => {
    expect(AUTH_ENDPOINTS.csrf).toBe("/auth/csrf");
  });

  it("should define registration endpoints", () => {
    expect(AUTH_ENDPOINTS.register).toBe("/auth/register");

    expect(AUTH_ENDPOINTS.verifyEmail).toBe("/auth/verify-email");

    expect(AUTH_ENDPOINTS.resendVerification).toBe("/auth/resend-verification");
  });

  it("should define login and refresh endpoints", () => {
    expect(AUTH_ENDPOINTS.login).toBe("/auth/login");
    expect(AUTH_ENDPOINTS.refresh).toBe("/auth/refresh");
  });

  it("should define password recovery endpoints", () => {
    expect(AUTH_ENDPOINTS.forgotPassword).toBe("/auth/forgot-password");

    expect(AUTH_ENDPOINTS.resetPassword).toBe("/auth/reset-password");
  });

  it("should define logout endpoints", () => {
    expect(AUTH_ENDPOINTS.logout).toBe("/auth/logout");
    expect(AUTH_ENDPOINTS.logoutAll).toBe("/auth/logout-all");
  });

  it("should define current user endpoint", () => {
    expect(AUTH_ENDPOINTS.currentUser).toBe("/users/me");
  });

  it("should define session endpoints", () => {
    const publicId = "123e4567-e89b-12d3-a456-426614174000";

    expect(AUTH_ENDPOINTS.sessions).toBe("/auth/sessions");

    expect(AUTH_ENDPOINTS.revokeSession(publicId)).toBe(
      `/auth/sessions/${publicId}`,
    );
  });

  it("should encode session path parameters", () => {
    expect(AUTH_ENDPOINTS.revokeSession("invalid/id")).toBe(
      "/auth/sessions/invalid%2Fid",
    );
  });

  it("should not duplicate api base url", () => {
    const endpoints = Object.values(AUTH_ENDPOINTS).filter(
      (value) => typeof value === "string",
    );

    for (const endpoint of endpoints) {
      expect(endpoint.startsWith("/")).toBe(true);
      expect(endpoint.startsWith("/api/v1")).toBe(false);
    }
  });
});
