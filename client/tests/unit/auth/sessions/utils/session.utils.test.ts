import { describe, expect, it } from "vitest";

import {
  getSessionIdentity,
  isSameSessionIdentity,
  identifyCurrentSession,
  hasValidCurrentSession,
} from "../../../../../src/features/core/auth/sessions/utils/session.utils";

import type {
  ManagedSession,
  SessionIdentity,
} from "../../../../../src/features/core/auth/sessions/types/session-management.types";

import type { AuthSession } from "../../../../../src/features/core/auth/types/auth-state.types";

const identity: SessionIdentity = {
  userPublicId: "11111111-1111-4111-8111-111111111111",

  sessionPublicId: "22222222-2222-4222-8222-222222222222",
};

const currentSession: ManagedSession = {
  publicId: identity.sessionPublicId,

  ipAddress: "127.0.0.1",

  userAgent: "Firefox Linux",

  status: "ACTIVE",

  current: true,

  createdAt: "2026-12-21T06:00:00Z",

  lastActivityAt: "2026-12-21T06:30:00Z",

  expiresAt: "2030-01-01T00:00:00Z",
};

const otherSession: ManagedSession = {
  ...currentSession,

  publicId: "33333333-3333-4333-8333-333333333333",

  current: false,
};

const authSession: AuthSession = {
  accessTokenExpiresAt: Date.now() + 900_000,

  response: {
    accessToken: "header.payload.signature",

    tokenType: "Bearer",

    expiresIn: 900,

    user: {
      publicId: identity.userPublicId,

      fullName: "BizOS Test User",

      email: "login.test@bizos.local",

      avatarUrl: null,

      status: "ACTIVE",

      emailVerified: true,
    },

    session: {
      publicId: identity.sessionPublicId,

      expiresAt: currentSession.expiresAt,
    },
  },
};

describe("session identity utilities", () => {
  it("should extract authenticated identity", () => {
    expect(
      getSessionIdentity({
        status: "authenticated",

        session: authSession,
      }),
    ).toEqual(identity);
  });

  it("should preserve identity during refresh", () => {
    expect(
      getSessionIdentity({
        status: "refreshing",

        session: authSession,
      }),
    ).toEqual(identity);
  });

  it("should reject anonymous identity", () => {
    expect(
      getSessionIdentity({
        status: "anonymous",

        session: null,

        reason: "logout",
      }),
    ).toBeNull();
  });

  it("should reject identity during logout", () => {
    expect(
      getSessionIdentity({
        status: "logging-out",

        session: authSession,
      }),
    ).toBeNull();
  });

  it("should match identical session identities", () => {
    expect(
      isSameSessionIdentity(
        identity,

        { ...identity },
      ),
    ).toBe(true);
  });

  it("should reject different session identities", () => {
    expect(
      isSameSessionIdentity(
        identity,

        {
          ...identity,

          sessionPublicId: otherSession.publicId,
        },
      ),
    ).toBe(false);
  });

  it("should reject different user identities", () => {
    expect(
      isSameSessionIdentity(
        identity,

        {
          ...identity,

          userPublicId: otherSession.publicId,
        },
      ),
    ).toBe(false);
  });
});

describe("current session identification", () => {
  it("should identify valid current session", () => {
    expect(
      identifyCurrentSession(
        [otherSession, currentSession],

        identity,
      ),
    ).toEqual({
      status: "identified",

      session: currentSession,
    });
  });

  it("should reject duplicate session ids", () => {
    expect(
      identifyCurrentSession(
        [currentSession, currentSession],

        identity,
      ),
    ).toEqual({
      status: "invalid",

      reason: "duplicate-session-id",
    });
  });

  it("should reject missing current session", () => {
    expect(
      identifyCurrentSession(
        [otherSession],

        identity,
      ),
    ).toEqual({
      status: "invalid",

      reason: "missing-current-session",
    });
  });

  it("should reject multiple current sessions", () => {
    expect(
      identifyCurrentSession(
        [
          currentSession,

          {
            ...otherSession,

            current: true,
          },
        ],

        identity,
      ),
    ).toEqual({
      status: "invalid",

      reason: "multiple-current-sessions",
    });
  });

  it("should reject mismatched current session id", () => {
    expect(
      identifyCurrentSession(
        [
          {
            ...currentSession,

            current: false,
          },

          {
            ...otherSession,

            current: true,
          },
        ],

        identity,
      ),
    ).toEqual({
      status: "invalid",

      reason: "current-session-mismatch",
    });
  });

  it.each(["REVOKED", "EXPIRED"] as const)(
    "should reject inactive current session %s",
    (status) => {
      expect(
        identifyCurrentSession(
          [
            {
              ...currentSession,

              status,
            },
          ],

          identity,
        ),
      ).toEqual({
        status: "invalid",

        reason: "inactive-current-session",
      });
    },
  );

  it("should preserve valid current session guard", () => {
    expect(
      hasValidCurrentSession(
        [currentSession, otherSession],

        identity,
      ),
    ).toBe(true);

    expect(
      hasValidCurrentSession(
        [otherSession],

        identity,
      ),
    ).toBe(false);
  });
});
