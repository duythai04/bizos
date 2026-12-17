import { describe, expect, it } from "vitest";

import {
  extractVerificationToken,
  isValidVerificationToken,
} from "../../../src/features/core/auth/utils/verification-token.utils";

const validToken = "a".repeat(43);

describe("verification token validation", () => {
  it("should accept a valid token", () => {
    expect(isValidVerificationToken(validToken)).toBe(true);
  });

  it("should accept base64url characters", () => {
    const token = "ABCDEFGHIJKLMNOPQRSTUVWXYZ" + "0123456789" + "-_abcde";

    expect(isValidVerificationToken(token)).toBe(true);
  });

  it.each([
    "",
    "a".repeat(42),
    "a".repeat(44),
    "a".repeat(42) + "+",
    "a".repeat(42) + "/",
    "a".repeat(42) + "=",
    "a".repeat(42) + " ",
    "a".repeat(42) + "\n",
    null,
    undefined,
    123,
    {},
  ])("should reject invalid token %#", (token) => {
    expect(isValidVerificationToken(token)).toBe(false);
  });
});

describe("verification token extraction", () => {
  it("should extract a valid fragment token", () => {
    expect(extractVerificationToken(`#token=${validToken}`)).toEqual({
      valid: true,
      token: validToken,
    });
  });

  it.each(["", "#", "#token="])("should detect missing token %#", (hash) => {
    expect(extractVerificationToken(hash)).toEqual({
      valid: false,
      reason: "missing-token",
    });
  });

  it.each([
    "#invalid",
    "#token=short",
    `token=${validToken}`,
    `#other=${validToken}`,
    `#token=${validToken}&token=${validToken}`,
    `#token=${validToken}&redirect=/dashboard`,
    `#token=${validToken}%20`,
    `#token= ${validToken}`,
    "#token=%E0%A4%A",
    `#token=${validToken}#`,
  ])("should reject malformed fragment %#", (hash) => {
    expect(extractVerificationToken(hash)).toEqual({
      valid: false,
      reason: "malformed-token",
    });
  });
});
