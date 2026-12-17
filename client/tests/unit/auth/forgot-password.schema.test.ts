import { describe, expect, expectTypeOf, it } from "vitest";

import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../../../src/features/core/auth/schemas";

import type { ForgotPasswordRequest } from "../../../src/features/core/auth/types";

describe("forgot password schema", () => {
  it("should match forgot password request type", () => {
    expectTypeOf<ForgotPasswordFormValues>().toEqualTypeOf<ForgotPasswordRequest>();
  });

  it("should accept valid email", () => {
    expect(
      forgotPasswordSchema.safeParse({
        email: "test@bizos.local",
      }).success,
    ).toBe(true);
  });

  it("should normalize email", () => {
    expect(
      forgotPasswordSchema.parse({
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
        forgotPasswordSchema.safeParse({
          email,
        }).success,
      ).toBe(false);
    },
  );

  it("should reject missing email", () => {
    expect(forgotPasswordSchema.safeParse({}).success).toBe(false);
  });
});
