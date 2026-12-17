import { describe, expect, it } from "vitest";

import {
  AUTH_PASSWORD_POLICY,
  AUTH_ACTION_TOKEN_POLICY,
  AUTH_USER_POLICY,
  AUTH_TOKEN_TYPE,
} from "../../../src/features/core/auth/constants/auth.constants";

describe("authentication constants", () => {
  it("should match backend password policy", () => {
    expect(AUTH_PASSWORD_POLICY.minLength).toBe(12);
    expect(AUTH_PASSWORD_POLICY.maxUtf8Bytes).toBe(72);
  });

  it("should match backend user policy", () => {
    expect(AUTH_USER_POLICY.emailMaxLength).toBe(254);
    expect(AUTH_USER_POLICY.fullNameMinLength).toBe(2);
    expect(AUTH_USER_POLICY.fullNameMaxLength).toBe(150);
  });

  it("should accept valid action token", () => {
    expect(AUTH_ACTION_TOKEN_POLICY.length).toBe(43);

    expect(
      AUTH_ACTION_TOKEN_POLICY.pattern.test("A".repeat(43)),
    ).toBe(true);
  });

  it("should reject short token", () => {
    expect(
      AUTH_ACTION_TOKEN_POLICY.pattern.test("A".repeat(42)),
    ).toBe(false);
  });

  it("should reject long token", () => {
    expect(
      AUTH_ACTION_TOKEN_POLICY.pattern.test("A".repeat(44)),
    ).toBe(false);
  });

  it("should reject invalid token characters", () => {
    expect(
      AUTH_ACTION_TOKEN_POLICY.pattern.test("A".repeat(42) + "+"),
    ).toBe(false);
  });

  it("should use bearer authentication", () => {
    expect(AUTH_TOKEN_TYPE).toBe("Bearer");
  });
});