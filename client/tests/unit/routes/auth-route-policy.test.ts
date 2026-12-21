import { describe, expect, it } from "vitest";

import {
  resolveProtectedRoute,
  resolveGuestRoute,
  type ProtectedRouteDecision,
  type GuestRouteDecision,
} from "../../../src/routes/guards/auth-route-policy";

import type { AuthStatus } from "../../../src/features/core/auth/types/auth-state.types";

describe("protected route policy", () => {
  const cases: [AuthStatus, ProtectedRouteDecision][] = [
    ["idle", "loading"],
    ["bootstrapping", "loading"],
    ["authenticated", "allow"],
    ["refreshing", "allow"],
    ["logging-out", "allow"],
    ["anonymous", "login"],
    ["unavailable", "unavailable"],
  ];

  it.each(cases)("should resolve %s to %s", (status, expected) => {
    expect(resolveProtectedRoute(status)).toBe(expected);
  });
});

describe("guest route policy", () => {
  const cases: [AuthStatus, GuestRouteDecision][] = [
    ["idle", "loading"],
    ["bootstrapping", "loading"],
    ["authenticated", "redirect"],
    ["refreshing", "redirect"],
    ["logging-out", "redirect"],
    ["anonymous", "allow"],
    ["unavailable", "allow"],
  ];

  it.each(cases)("should resolve %s to %s", (status, expected) => {
    expect(resolveGuestRoute(status)).toBe(expected);
  });
});
