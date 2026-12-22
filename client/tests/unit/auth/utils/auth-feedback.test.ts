import { describe, expect, it } from "vitest";

import {
  resolveAnonymousAuthFeedback,
  resolveGlobalAuthFeedback,
  resolveLoginAuthFeedback,
} from "../../../../src/features/core/auth/utils/auth-feedback";

describe("authentication feedback", () => {
  it.each([
    ["logout", "global", "success", "status"],

    ["logout-all", "global", "success", "status"],

    ["expired", "global", "warning", "alert"],

    ["remote-logout", "global", "warning", "status"],

    ["remote-password-reset", "global", "warning", "status"],

    ["remote-session-changed", "global", "warning", "status"],

    ["password-changed", "login", "success", "status"],

    ["remote-password-changed", "login", "warning", "status"],

    ["password-change-uncertain", "login", "warning", "alert"],
  ] as const)(
    "should resolve feedback for %s",

    (reason, scope, tone, role) => {
      const feedback = resolveAnonymousAuthFeedback(reason);

      expect(feedback).toMatchObject({
        scope,

        tone,

        role,
      });

      expect(feedback?.message).toBeTruthy();
    },
  );

  it.each(["manual", "no-session", "password-reset"] as const)(
    "should suppress feedback for %s",

    (reason) => {
      expect(resolveAnonymousAuthFeedback(reason)).toBeNull();
    },
  );

  it("should resolve unavailable authentication feedback", () => {
    expect(
      resolveGlobalAuthFeedback({
        status: "unavailable",

        session: null,
      }),
    ).toMatchObject({
      scope: "global",

      tone: "warning",

      role: "status",
    });
  });

  it.each([
    "password-changed",

    "remote-password-changed",

    "password-change-uncertain",
  ] as const)(
    "should not duplicate login feedback globally for %s",

    (reason) => {
      expect(
        resolveGlobalAuthFeedback({
          status: "anonymous",

          session: null,

          reason,
        }),
      ).toBeNull();

      expect(resolveLoginAuthFeedback(reason)).not.toBeNull();
    },
  );

  it("should not display global logout feedback inside login form", () => {
    expect(resolveLoginAuthFeedback("logout")).toBeNull();
  });

  it("should not display login feedback without a reason", () => {
    expect(resolveLoginAuthFeedback(null)).toBeNull();
  });

  it.each(["idle", "bootstrapping"] as const)(
    "should not display feedback during %s",

    (status) => {
      expect(
        resolveGlobalAuthFeedback({
          status,

          session: null,
        }),
      ).toBeNull();
    },
  );
});
