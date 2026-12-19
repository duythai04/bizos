import { describe, expect, it } from "vitest";

import { readResetPasswordToken } from "../../../src/features/core/auth/utils/reset-password-token";

const validToken = "A".repeat(43);

describe("reset password token", () => {
  it("should extract valid token from fragment", () => {
    expect(readResetPasswordToken(`#token=${validToken}`)).toBe(validToken);
  });

  it("should reject missing token", () => {
    expect(readResetPasswordToken("")).toBeNull();
  });

  it("should reject empty token", () => {
    expect(readResetPasswordToken("#token=")).toBeNull();
  });

  it("should reject invalid token length", () => {
    expect(readResetPasswordToken("#token=123")).toBeNull();
  });

  it("should reject invalid token characters", () => {
    expect(readResetPasswordToken(`#token=${"!".repeat(43)}`)).toBeNull();
  });

  it("should reject duplicated token parameters", () => {
    expect(
      readResetPasswordToken(`#token=${validToken}&token=${validToken}`),
    ).toBeNull();
  });

  it("should reject token outside fragment", () => {
    expect(readResetPasswordToken(`?token=${validToken}`)).toBeNull();
  });
});
