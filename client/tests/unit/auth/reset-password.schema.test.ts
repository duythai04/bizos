import { describe, expect, expectTypeOf, it } from "vitest";

import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../../../src/features/core/auth/schemas";

import type { ResetPasswordRequest } from "../../../src/features/core/auth/types";

import { AUTH_VALIDATION_MESSAGES as messages } from "../../../src/features/core/auth/constants/auth-validation.messages";

const validRequest = {
  token: "a".repeat(43),
  password: "NewPassword1234!",
  confirmPassword: "NewPassword1234!",
};

describe("reset password schema", () => {
  it("should match reset password request type", () => {
    expectTypeOf<ResetPasswordFormValues>().toExtend<ResetPasswordRequest>();

    expectTypeOf<ResetPasswordRequest>().toExtend<ResetPasswordFormValues>();

    expectTypeOf<keyof ResetPasswordFormValues>().toEqualTypeOf<
      keyof ResetPasswordRequest
    >();
  });

  it("should accept valid reset request", () => {
    expect(resetPasswordSchema.safeParse(validRequest).success).toBe(true);
  });

  it.each([
    ["token", ""],
    ["token", "invalid"],
    ["token", "a".repeat(44)],
    ["password", ""],
    ["password", "short"],
    ["password", "a".repeat(73)],
    ["password", "😀".repeat(19)],
    ["confirmPassword", ""],
    ["confirmPassword", "DifferentPassword123!"],
  ])("should reject invalid %s", (field, value) => {
    expect(
      resetPasswordSchema.safeParse({
        ...validRequest,
        [field]: value,
      }).success,
    ).toBe(false);
  });

  it("should report password mismatch", () => {
    const result = resetPasswordSchema.safeParse({
      ...validRequest,
      confirmPassword: "DifferentPassword123!",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["confirmPassword"],
            message: messages.confirmPassword.mismatch,
          }),
        ]),
      );
    }
  });

  it("should report mismatch when token is invalid", () => {
    const result = resetPasswordSchema.safeParse({
      ...validRequest,
      token: "invalid",
      confirmPassword: "DifferentPassword123!",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path[0]);

      expect(paths).toContain("token");
      expect(paths).toContain("confirmPassword");
    }
  });

  it("should preserve password whitespace", () => {
    const password = " NewPassword1234! ";

    const result = resetPasswordSchema.parse({
      ...validRequest,
      password,
      confirmPassword: password,
    });

    expect(result.password).toBe(password);
    expect(result.confirmPassword).toBe(password);
  });

  it("should accept maximum utf8 password length", () => {
    const password = "😀".repeat(18);

    expect(
      resetPasswordSchema.safeParse({
        ...validRequest,
        password,
        confirmPassword: password,
      }).success,
    ).toBe(true);
  });

  it("should reject missing fields", () => {
    expect(resetPasswordSchema.safeParse({}).success).toBe(false);
  });

  it("should remove unknown fields", () => {
    const result = resetPasswordSchema.parse({
      ...validRequest,
      userId: 123,
      email: "another@example.com",
    });

    expect(result).toEqual(validRequest);
  });
});
