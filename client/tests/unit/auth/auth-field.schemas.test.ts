import { describe, expect, it } from "vitest";

import {
  emailSchema,
  fullNameSchema,
  newPasswordSchema,
  loginPasswordSchema,
  confirmPasswordSchema,
  actionTokenSchema,
} from "../../../src/features/core/auth/schemas";

describe("email schema", () => {
  it.each([
    "user@example.com",
    "user.name@example.com",
    "user+test@example.com",
    "user@bizos.local",
  ])("should accept valid email", (value) => {
    expect(emailSchema.safeParse(value).success).toBe(true);
  });

  it.each([
    "",
    " ",
    "invalid",
    "user@",
    "@example.com",
    "user@example",
    "user name@example.com",
    `${"a".repeat(250)}@example.com`,
    null,
    undefined,
    123,
  ])("should reject invalid email", (value) => {
    expect(emailSchema.safeParse(value).success).toBe(false);
  });

  it("should normalize email", () => {
    expect(emailSchema.parse("  USER@EXAMPLE.COM  ")).toBe("user@example.com");
  });
});

describe("full name schema", () => {
  it.each([
    "AB",
    "Nguyễn Văn A",
    "Lường Duy Thái",
    "山田太郎",
    "a".repeat(150),
  ])("should accept valid full name", (value) => {
    expect(fullNameSchema.safeParse(value).success).toBe(true);
  });

  it.each(["", " ", "A", "a".repeat(151), null, undefined])(
    "should reject invalid full name",
    (value) => {
      expect(fullNameSchema.safeParse(value).success).toBe(false);
    },
  );

  it("should trim full name", () => {
    expect(fullNameSchema.parse("  Nguyễn Văn A  ")).toBe("Nguyễn Văn A");
  });
});

describe("new password schema", () => {
  it.each([
    "Password1234!",
    "a".repeat(12),
    "a".repeat(72),
    "😀".repeat(12),
    "😀".repeat(18),
    "é".repeat(36),
    " Password1234! ",
  ])("should accept valid password", (value) => {
    expect(newPasswordSchema.safeParse(value).success).toBe(true);
  });

  it.each([
    "",
    " ".repeat(12),
    "a".repeat(11),
    "a".repeat(73),
    "😀".repeat(11),
    "😀".repeat(19),
    "é".repeat(37),
    null,
    undefined,
  ])("should reject invalid password", (value) => {
    expect(newPasswordSchema.safeParse(value).success).toBe(false);
  });

  it("should preserve password exactly", () => {
    const password = " Password1234! ";

    expect(newPasswordSchema.parse(password)).toBe(password);
  });
});

describe("login password schema", () => {
  it.each([
    "a",
    "short-password",
    "a".repeat(72),
    "😀".repeat(18),
    " Password1234! ",
  ])("should accept valid login password", (value) => {
    expect(loginPasswordSchema.safeParse(value).success).toBe(true);
  });

  it.each(["", " ", "\t\n", "a".repeat(73), "😀".repeat(19), null, undefined])(
    "should reject invalid login password",
    (value) => {
      expect(loginPasswordSchema.safeParse(value).success).toBe(false);
    },
  );
});

describe("confirm password schema", () => {
  it.each(["Password1234!", "a", "a".repeat(72), "😀".repeat(18)])(
    "should accept valid confirmation",
    (value) => {
      expect(confirmPasswordSchema.safeParse(value).success).toBe(true);
    },
  );

  it.each(["", " ", "a".repeat(73), "😀".repeat(19), null, undefined])(
    "should reject invalid confirmation",
    (value) => {
      expect(confirmPasswordSchema.safeParse(value).success).toBe(false);
    },
  );
});

describe("action token schema", () => {
  it.each([
    "a".repeat(43),
    "A".repeat(43),
    "1".repeat(43),
    "-".repeat(43),
    "_".repeat(43),
  ])("should accept valid action token format", (value) => {
    expect(actionTokenSchema.safeParse(value).success).toBe(true);
  });

  it.each([
    "",
    "a".repeat(42),
    "a".repeat(44),
    "a".repeat(42) + "=",
    "a".repeat(42) + "+",
    "a".repeat(42) + "/",
    "a".repeat(42) + " ",
    "a".repeat(42) + "\n",
    " " + "a".repeat(43),
    null,
    undefined,
  ])("should reject invalid action token", (value) => {
    expect(actionTokenSchema.safeParse(value).success).toBe(false);
  });
});
