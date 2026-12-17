import { describe, expect, it } from "vitest";

import {
  parseAuthResponse,
  registerResponseSchema,
  loginResponseSchema,
  refreshTokenResponseSchema,
  verifyEmailResponseSchema,
  resendVerificationResponseSchema,
  forgotPasswordResponseSchema,
  resetPasswordResponseSchema,
  logoutResponseSchema,
  logoutAllResponseSchema,
  sessionsResponseSchema,
  sessionRevocationResponseSchema,
  currentUserSchema,
} from "../../../src/features/core/auth/schemas";

const publicId = "550e8400-e29b-41d4-a716-446655440000";

const timestamp = "2026-12-17T12:00:00Z";

const user = {
  publicId,
  fullName: "Test User",
  email: "test@bizos.local",
  avatarUrl: null,
  status: "ACTIVE",
  emailVerified: true,
};

const session = {
  publicId,
  expiresAt: timestamp,
};

const accessToken = {
  accessToken: "header.payload.signature",
  tokenType: "Bearer",
  expiresIn: 900,
};

const loginResponse = {
  ...accessToken,
  user,
  session,
};

const currentUser = {
  ...user,
  phoneNumber: null,
  createdAt: timestamp,
  lastLoginAt: timestamp,
};

const userSession = {
  publicId,
  ipAddress: "127.0.0.1",
  userAgent: "Firefox",
  status: "ACTIVE",
  current: true,
  createdAt: timestamp,
  lastActivityAt: timestamp,
  expiresAt: timestamp,
};

describe("authentication response schemas", () => {
  it("should parse register response", () => {
    expect(
      registerResponseSchema.safeParse({
        publicId,
        fullName: "Test User",
        email: "test@bizos.local",
        status: "PENDING_VERIFICATION",
        emailVerified: false,
        createdAt: timestamp,
      }).success,
    ).toBe(true);
  });

  it("should parse login response", () => {
    expect(loginResponseSchema.safeParse(loginResponse).success).toBe(true);
  });

  it("should parse refresh response", () => {
    expect(
      refreshTokenResponseSchema.safeParse({
        ...accessToken,
        expiresAt: timestamp,
      }).success,
    ).toBe(true);
  });

  it("should parse verify email response", () => {
    expect(
      verifyEmailResponseSchema.safeParse({
        emailVerified: true,
        status: "ACTIVE",
      }).success,
    ).toBe(true);
  });

  it("should parse resend verification response", () => {
    expect(
      resendVerificationResponseSchema.safeParse({
        accepted: true,
      }).success,
    ).toBe(true);
  });

  it("should parse forgot password response", () => {
    expect(
      forgotPasswordResponseSchema.safeParse({
        accepted: true,
      }).success,
    ).toBe(true);
  });

  it("should parse reset password response", () => {
    expect(
      resetPasswordResponseSchema.safeParse({
        passwordReset: true,
      }).success,
    ).toBe(true);
  });

  it("should parse logout response", () => {
    expect(
      logoutResponseSchema.safeParse({
        loggedOut: true,
      }).success,
    ).toBe(true);
  });

  it("should parse logout all response", () => {
    expect(
      logoutAllResponseSchema.safeParse({
        revokedSessions: 3,
      }).success,
    ).toBe(true);
  });

  it("should parse sessions response", () => {
    expect(sessionsResponseSchema.safeParse([userSession]).success).toBe(true);
  });

  it("should parse empty sessions response", () => {
    expect(sessionsResponseSchema.safeParse([]).success).toBe(true);
  });

  it("should parse session revocation response", () => {
    expect(
      sessionRevocationResponseSchema.safeParse({
        publicId,
        revoked: true,
        current: false,
      }).success,
    ).toBe(true);
  });

  it("should parse current user response", () => {
    expect(currentUserSchema.safeParse(currentUser).success).toBe(true);
  });

  it.each([
    { ...loginResponse, accessToken: null },
    { ...loginResponse, accessToken: "" },
    { ...loginResponse, tokenType: "Basic" },
    { ...loginResponse, expiresIn: "900" },
    { ...loginResponse, expiresIn: -1 },
    { ...loginResponse, expiresIn: 0 },
    { ...loginResponse, user: null },
    {
      ...loginResponse,
      user: { ...user, status: "UNKNOWN" },
    },
    {
      ...loginResponse,
      user: { ...user, publicId: "invalid" },
    },
    {
      ...loginResponse,
      session: { ...session, expiresAt: "invalid" },
    },
  ])("should reject malformed login response", (value) => {
    expect(loginResponseSchema.safeParse(value).success).toBe(false);
  });

  it("should normalize invalid authentication response", () => {
    expect(() => parseAuthResponse(loginResponseSchema, {})).toThrow(
      "Invalid authentication response",
    );
  });

  it("should reject negative revoked session count", () => {
    expect(
      logoutAllResponseSchema.safeParse({
        revokedSessions: -1,
      }).success,
    ).toBe(false);
  });

  it("should reject invalid session status", () => {
    expect(
      sessionsResponseSchema.safeParse([{ ...userSession, status: "UNKNOWN" }])
        .success,
    ).toBe(false);
  });

  it("should accept nullable user fields", () => {
    expect(
      currentUserSchema.safeParse({
        ...currentUser,
        avatarUrl: null,
        phoneNumber: null,
        lastLoginAt: null,
      }).success,
    ).toBe(true);
  });
});
