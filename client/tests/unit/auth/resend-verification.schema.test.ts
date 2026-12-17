import { describe, expect, expectTypeOf, it } from "vitest";

import {
  resendVerificationSchema,
  type ResendVerificationFormValues,
} from "../../../src/features/core/auth/schemas";

import type { ResendVerificationRequest } from "../../../src/features/core/auth/types";

describe("resend verification schema", () => {
  it("should match resend verification request type", () => {
    expectTypeOf<ResendVerificationFormValues>().toEqualTypeOf<ResendVerificationRequest>();
  });

  it("should accept valid email", () => {
    expect(
      resendVerificationSchema.safeParse({
        email: "test@bizos.local",
      }).success,
    ).toBe(true);
  });

  it("should normalize email", () => {
    expect(
      resendVerificationSchema.parse({
        email: " TEST@BIZOS.LOCAL ",
      }),
    ).toEqual({
      email: "test@bizos.local",
    });
  });

  it.each(["", " ", "invalid", "user@", null, undefined])(
    "should reject invalid email",
    (email) => {
      expect(
        resendVerificationSchema.safeParse({
          email,
        }).success,
      ).toBe(false);
    },
  );

  it("should reject missing email", () => {
    expect(resendVerificationSchema.safeParse({}).success).toBe(false);
  });
});
