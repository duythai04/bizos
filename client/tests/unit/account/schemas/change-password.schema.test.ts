import { describe, expect, it } from "vitest";

import {
  changePasswordSchema,
  changePasswordRequestSchema,
} from "../../../../src/features/core/account/schemas/change-password.schema";

const validRequest = {
  currentPassword: "CurrentTestPassword123!",

  newPassword: "NewTestPassword123!",

  confirmPassword: "NewTestPassword123!",
};

describe("change password schema", () => {
  it("should accept a valid change password request", () => {
    expect(changePasswordSchema.parse(validRequest)).toEqual(validRequest);
  });

  it("should accept a shorter current password", () => {
    const result = changePasswordSchema.safeParse({
      ...validRequest,

      currentPassword: "old123",
    });

    expect(result.success).toBe(true);
  });

  it.each(["currentPassword", "newPassword", "confirmPassword"] as const)(
    "should reject empty %s",
    (field) => {
      const result = changePasswordSchema.safeParse({
        ...validRequest,

        [field]: "",
      });

      expect(result.success).toBe(false);
    },
  );

  it.each(["currentPassword", "newPassword", "confirmPassword"] as const)(
    "should reject blank %s",
    (field) => {
      const result = changePasswordSchema.safeParse({
        ...validRequest,

        [field]: "   \t",
      });

      expect(result.success).toBe(false);
    },
  );

  it("should reject a short new password", () => {
    const result = changePasswordSchema.safeParse({
      ...validRequest,

      newPassword: "short123",

      confirmPassword: "short123",
    });

    expect(result.success).toBe(false);
  });

  it("should accept exactly twelve characters", () => {
    const password = "a".repeat(12);

    const result = changePasswordSchema.safeParse({
      ...validRequest,

      newPassword: password,

      confirmPassword: password,
    });

    expect(result.success).toBe(true);
  });

  it("should reject eleven unicode code points", () => {
    const password = "😀".repeat(11);

    const result = changePasswordSchema.safeParse({
      ...validRequest,

      newPassword: password,

      confirmPassword: password,
    });

    expect(result.success).toBe(false);
  });

  it("should accept twelve unicode code points", () => {
    const password = "😀".repeat(12);

    const result = changePasswordSchema.safeParse({
      ...validRequest,

      newPassword: password,

      confirmPassword: password,
    });

    expect(result.success).toBe(true);
  });

  it("should accept exactly seventy-two ASCII bytes", () => {
    const password = "a".repeat(72);

    const result = changePasswordSchema.safeParse({
      ...validRequest,

      newPassword: password,

      confirmPassword: password,
    });

    expect(result.success).toBe(true);
  });

  it("should accept exactly seventy-two UTF-8 bytes", () => {
    const password = "😀".repeat(18);

    const result = changePasswordSchema.safeParse({
      ...validRequest,

      newPassword: password,

      confirmPassword: password,
    });

    expect(result.success).toBe(true);
  });

  it.each(["currentPassword", "newPassword", "confirmPassword"] as const)(
    "should reject %s exceeding UTF-8 byte limit",
    (field) => {
      const password = "😀".repeat(19);

      const result = changePasswordSchema.safeParse({
        ...validRequest,

        [field]: password,
      });

      expect(result.success).toBe(false);
    },
  );

  it("should reject unmatched password confirmation", () => {
    const result = changePasswordSchema.safeParse({
      ...validRequest,

      confirmPassword: "DifferentPassword123!",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["confirmPassword"],
          }),
        ]),
      );
    }
  });

  it("should reject unchanged password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: validRequest.currentPassword,

      newPassword: validRequest.currentPassword,

      confirmPassword: validRequest.currentPassword,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["newPassword"],
          }),
        ]),
      );
    }
  });

  it("should preserve password whitespace", () => {
    const request = {
      currentPassword: "  CurrentPassword123!  ",

      newPassword: "  NewPassword123!  ",

      confirmPassword: "  NewPassword123!  ",
    };

    expect(changePasswordSchema.parse(request)).toEqual(request);
  });

  it("should remove unauthorized request fields", () => {
    const result = changePasswordRequestSchema.parse({
      ...validRequest,

      userPublicId: "another-user",

      sessionPublicId: "another-session",

      email: "another@bizos.local",
    });

    expect(result).toEqual(validRequest);
  });

  it("should reject non-string password fields", () => {
    const result = changePasswordSchema.safeParse({
      ...validRequest,

      currentPassword: 123456,
    });

    expect(result.success).toBe(false);
  });
});
