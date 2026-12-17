import { describe, expect, expectTypeOf, it } from "vitest";

import {
  verifyEmailSchema,
  type VerifyEmailFormValues,
} from "../../../src/features/core/auth/schemas";

import type { VerifyEmailRequest } from "../../../src/features/core/auth/types";

describe("verify email schema", () => {
  it("should match verify email request type", () => {
    expectTypeOf<VerifyEmailFormValues>().toEqualTypeOf<VerifyEmailRequest>();
  });

  it("should accept valid token format", () => {
    expect(
      verifyEmailSchema.safeParse({
        token: "a".repeat(43),
      }).success,
    ).toBe(true);
  });

  it.each([
    "",
    "a".repeat(42),
    "a".repeat(44),
    "a".repeat(42) + "=",
    "a".repeat(42) + "/",
    " " + "a".repeat(43),
    null,
    undefined,
  ])("should reject invalid token", (token) => {
    expect(
      verifyEmailSchema.safeParse({
        token,
      }).success,
    ).toBe(false);
  });

  it("should reject missing token", () => {
    expect(verifyEmailSchema.safeParse({}).success).toBe(false);
  });

  it("should remove unknown fields", () => {
    const token = "a".repeat(43);

    expect(
      verifyEmailSchema.parse({
        token,
        emailVerified: true,
      }),
    ).toEqual({ token });
  });
});
