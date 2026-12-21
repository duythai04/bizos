import { describe, expect, it } from "vitest";

import {
  getSessionDevice,
  formatSessionDate,
  sortSessions,
} from "../../../../../src/features/core/auth/sessions/utils/session-display.utils";

import type { ManagedSession } from "../../../../../src/features/core/auth/sessions/types/session-management.types";

const currentSession: ManagedSession = {
  publicId: "11111111-1111-4111-8111-111111111111",

  ipAddress: "127.0.0.1",

  userAgent: "Firefox Linux",

  status: "ACTIVE",

  current: true,

  createdAt: "2026-12-21T06:00:00Z",

  lastActivityAt: "2026-12-21T06:10:00Z",

  expiresAt: "2030-01-01T00:00:00Z",
};

const otherSession: ManagedSession = {
  ...currentSession,

  publicId: "22222222-2222-4222-8222-222222222222",

  current: false,

  lastActivityAt: "2026-12-21T06:20:00Z",
};

describe("session display utilities", () => {
  it.each([
    {
      agent: "Firefox Linux",

      browser: "Firefox",

      operatingSystem: "Linux",

      kind: "desktop",
    },

    {
      agent: "Windows Chrome/120 Safari/537",

      browser: "Google Chrome",

      operatingSystem: "Windows",

      kind: "desktop",
    },

    {
      agent: "Windows Chrome/120 Edg/120",

      browser: "Microsoft Edge",

      operatingSystem: "Windows",

      kind: "desktop",
    },

    {
      agent: "Windows Chrome/120 OPR/120",

      browser: "Opera",

      operatingSystem: "Windows",

      kind: "desktop",
    },

    {
      agent: "Android Linux Chrome/120",

      browser: "Google Chrome",

      operatingSystem: "Android",

      kind: "mobile",
    },

    {
      agent: "iPhone Mac OS X Safari/605",

      browser: "Safari",

      operatingSystem: "iOS",

      kind: "mobile",
    },

    {
      agent: "Macintosh Mac OS X Safari/605",

      browser: "Safari",

      operatingSystem: "macOS",

      kind: "desktop",
    },
  ])(
    "should identify $browser on $operatingSystem",
    ({ agent, browser, operatingSystem, kind }) => {
      expect(getSessionDevice(agent)).toMatchObject({
        browser,

        operatingSystem,

        kind,
      });
    },
  );

  it("should handle missing user agent", () => {
    expect(getSessionDevice(null)).toMatchObject({
      kind: "unknown",

      browser: "Trình duyệt không xác định",
    });
  });

  it("should format valid session date", () => {
    expect(formatSessionDate("2026-12-21T06:00:00Z")).not.toBe(
      "Không xác định",
    );
  });

  it("should handle invalid session date", () => {
    expect(formatSessionDate("invalid-date")).toBe("Không xác định");
  });

  it("should prioritize current session", () => {
    const sorted = sortSessions([otherSession, currentSession]);

    expect(sorted[0]).toBe(currentSession);
  });

  it("should sort other sessions by latest activity", () => {
    const earlierSession: ManagedSession = {
      ...otherSession,

      publicId: "33333333-3333-4333-8333-333333333333",

      lastActivityAt: "2026-12-21T06:01:00Z",
    };

    const sorted = sortSessions([earlierSession, otherSession]);

    expect(sorted[0]).toBe(otherSession);

    expect(sorted[1]).toBe(earlierSession);
  });

  it("should not mutate input sessions", () => {
    const original = [otherSession, currentSession];

    sortSessions(original);

    expect(original[0]).toBe(otherSession);

    expect(original[1]).toBe(currentSession);
  });
});
