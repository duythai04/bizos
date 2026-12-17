import { describe, expect, expectTypeOf, it } from "vitest";

import {
  loginSchema,
  type LoginFormValues,
} from "../../../src/features/core/auth/schemas";

import type { LoginRequest } from "../../../src/features/core/auth/types";

const validRequest = {
  email: "test@bizos.local",
  password: "Password1234!",
};

describe("login schema", () => {
  it("should match login request type", () => {
    expectTypeOf<LoginFormValues>().toEqualTypeOf<LoginRequest>();
  });

  it("should accept valid login", () => {
    expect(loginSchema.safeParse(validRequest).success).toBe(true);
  });

  it("should normalize email", () => {
    const result = loginSchema.parse({
      ...validRequest,
      email: " TEST@BIZOS.LOCAL ",
    });

    expect(result.email).toBe("test@bizos.local");
  });

  it("should accept short login password", () => {
    expect(
      loginSchema.safeParse({
        ...validRequest,
        password: "short",
      }).success,
    ).toBe(true);
  });

  it("should preserve password whitespace", () => {
    const password = " Password1234! ";

    const result = loginSchema.parse({
      ...validRequest,
      password,
    });

    expect(result.password).toBe(password);
  });

  it.each([
    ["email", ""],
    ["email", "invalid"],
    ["password", ""],
    ["password", " "],
    ["password", "a".repeat(73)],
    ["password", "😀".repeat(19)],
  ])("should reject invalid %s", (field, value) => {
    expect(
      loginSchema.safeParse({
        ...validRequest,
        [field]: value,
      }).success,
    ).toBe(false);
  });

  it("should reject missing fields", () => {
    expect(loginSchema.safeParse({}).success).toBe(false);
  });

  it("should remove unknown fields", () => {
    const result = loginSchema.parse({
      ...validRequest,
      role: "ADMIN",
    });

    expect(result).toEqual(validRequest);
  });
});
