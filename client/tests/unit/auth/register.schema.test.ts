import { describe, expect, expectTypeOf, it } from "vitest";

import {
  registerSchema,
  type RegisterFormValues,
} from "../../../src/features/core/auth/schemas";

import type { RegisterRequest } from "../../../src/features/core/auth/types";

import { AUTH_VALIDATION_MESSAGES as messages } from "../../../src/features/core/auth/constants/auth-validation.messages";

const validRequest = {
  fullName: "Test User",
  email: "test@bizos.local",
  password: "Password1234!",
  confirmPassword: "Password1234!",
};

describe("register schema", () => {
  it("should match register request type", () => {
    expectTypeOf<RegisterFormValues>().toEqualTypeOf<RegisterRequest>();
  });

  it("should accept valid registration", () => {
    expect(registerSchema.safeParse(validRequest).success).toBe(true);
  });

  it("should normalize registration data", () => {
    const result = registerSchema.parse({
      ...validRequest,
      fullName: "  Test User  ",
      email: "  TEST@BIZOS.LOCAL  ",
    });

    expect(result.fullName).toBe("Test User");
    expect(result.email).toBe("test@bizos.local");
  });

  it("should preserve password", () => {
    const password = " Password1234! ";

    const result = registerSchema.parse({
      ...validRequest,
      password,
      confirmPassword: password,
    });

    expect(result.password).toBe(password);
    expect(result.confirmPassword).toBe(password);
  });

  it.each([
    ["fullName", ""],
    ["fullName", "A"],
    ["fullName", "a".repeat(151)],
    ["email", ""],
    ["email", "invalid"],
    ["password", ""],
    ["password", "short"],
    ["password", "a".repeat(73)],
    ["confirmPassword", ""],
    ["confirmPassword", "DifferentPassword123!"],
  ])("should reject invalid %s", (field, value) => {
    const result = registerSchema.safeParse({
      ...validRequest,
      [field]: value,
    });

    expect(result.success).toBe(false);
  });

  it("should report mismatch on confirmation field", () => {
    const result = registerSchema.safeParse({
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

  it("should report mismatch when email is invalid", () => {
    const result = registerSchema.safeParse({
      ...validRequest,
      email: "invalid",
      confirmPassword: "DifferentPassword123!",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path[0]);

      expect(paths).toContain("email");
      expect(paths).toContain("confirmPassword");
    }
  });

  it("should remove unknown fields", () => {
    const result = registerSchema.parse({
      ...validRequest,
      role: "ADMIN",
      status: "ACTIVE",
    });

    expect(result).not.toHaveProperty("role");
    expect(result).not.toHaveProperty("status");
  });

  it("should reject missing request fields", () => {
    expect(registerSchema.safeParse({}).success).toBe(false);
  });
});
