import { describe, expect, it } from "vitest";

import {
  parseAuthResponse,
  sessionsResponseSchema,
  sessionRevocationResponseSchema,
  logoutAllResponseSchema,
} from "../../../../../src/features/core/auth/schemas";

import type { UserSession } from "../../../../../src/features/core/auth/types";

const currentSession: UserSession = {
  publicId: "550e8400-e29b-41d4-a716-446655440000",

  ipAddress: "127.0.0.1",

  userAgent: "Firefox",

  status: "ACTIVE",

  current: true,

  createdAt: "2026-12-21T06:00:00Z",

  lastActivityAt: "2026-12-21T06:30:00Z",

  expiresAt: "2030-01-01T00:00:00Z",
};

const otherSession: UserSession = {
  ...currentSession,

  publicId: "550e8400-e29b-41d4-a716-446655440001",

  userAgent: "Chrome",

  current: false,
};

describe("session list contract", () => {
  it("should parse multiple sessions", () => {
    const result = parseAuthResponse(sessionsResponseSchema, [
      currentSession,
      otherSession,
    ]);

    expect(result).toHaveLength(2);

    expect(result[0]).toEqual(currentSession);

    expect(result[1]).toEqual(otherSession);
  });

  it("should preserve current session information", () => {
    const result = parseAuthResponse(sessionsResponseSchema, [
      currentSession,
      otherSession,
    ]);

    const current = result.filter((session) => session.current);

    expect(current).toHaveLength(1);

    expect(current[0]?.publicId).toBe(currentSession.publicId);
  });

  it("should accept nullable device metadata", () => {
    const result = parseAuthResponse(sessionsResponseSchema, [
      {
        ...otherSession,

        ipAddress: null,

        userAgent: null,
      },
    ]);

    expect(result[0]?.ipAddress).toBeNull();

    expect(result[0]?.userAgent).toBeNull();
  });

  it.each(["ACTIVE", "REVOKED", "EXPIRED"])(
    "should accept session status %s",
    (status) => {
      expect(
        sessionsResponseSchema.safeParse([
          {
            ...otherSession,
            status,
          },
        ]).success,
      ).toBe(true);
    },
  );

  it("should accept empty session list", () => {
    expect(parseAuthResponse(sessionsResponseSchema, [])).toEqual([]);
  });

  it.each([
    {
      ...currentSession,
      publicId: "invalid-session-id",
    },
    {
      ...currentSession,
      status: "UNKNOWN",
    },
    {
      ...currentSession,
      current: "true",
    },
    {
      ...currentSession,
      createdAt: "invalid-date",
    },
    {
      ...currentSession,
      lastActivityAt: null,
    },
    {
      ...currentSession,
      expiresAt: "invalid-date",
    },
  ])("should reject malformed session %#", (session) => {
    expect(sessionsResponseSchema.safeParse([session]).success).toBe(false);
  });

  it("should reject invalid list envelope", () => {
    expect(
      sessionsResponseSchema.safeParse({
        sessions: [currentSession],
      }).success,
    ).toBe(false);
  });
});

describe("session revocation contract", () => {
  it("should parse successful session revocation", () => {
    const response = {
      publicId: otherSession.publicId,

      revoked: true,

      current: false,
    };

    expect(
      parseAuthResponse(sessionRevocationResponseSchema, response),
    ).toEqual(response);
  });

  it("should preserve unsuccessful revocation result", () => {
    const response = {
      publicId: otherSession.publicId,

      revoked: false,

      current: false,
    };

    expect(
      parseAuthResponse(sessionRevocationResponseSchema, response).revoked,
    ).toBe(false);
  });

  it("should reject invalid revocation public id", () => {
    expect(
      sessionRevocationResponseSchema.safeParse({
        publicId: "invalid-id",

        revoked: true,

        current: false,
      }).success,
    ).toBe(false);
  });

  it("should reject invalid revoked flag", () => {
    expect(
      sessionRevocationResponseSchema.safeParse({
        publicId: otherSession.publicId,

        revoked: "true",

        current: false,
      }).success,
    ).toBe(false);
  });
});

describe("logout all contract", () => {
  it.each([0, 1, 3, 10])(
    "should accept revoked session count %i",
    (revokedSessions) => {
      expect(
        parseAuthResponse(logoutAllResponseSchema, { revokedSessions })
          .revokedSessions,
      ).toBe(revokedSessions);
    },
  );

  it.each([-1, 1.5, "3", null])(
    "should reject invalid revoked session count %#",
    (revokedSessions) => {
      expect(
        logoutAllResponseSchema.safeParse({
          revokedSessions,
        }).success,
      ).toBe(false);
    },
  );
});
