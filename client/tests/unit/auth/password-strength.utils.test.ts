import { describe, expect, it } from "vitest";

import { evaluatePasswordStrength } from "../../../src/features/core/auth/utils/password-strength.utils";

describe("password strength", () => {
  it("should handle empty password", () => {
    expect(evaluatePasswordStrength("")).toEqual({
      level: "empty",
      score: 0,
      label: "Chưa nhập mật khẩu",
      meetsPolicy: false,
    });
  });

  it("should reject short password", () => {
    const result = evaluatePasswordStrength("short");

    expect(result.level).toBe("invalid");
    expect(result.meetsPolicy).toBe(false);
  });

  it("should reject blank password", () => {
    const result = evaluatePasswordStrength(" ".repeat(12));

    expect(result.meetsPolicy).toBe(false);
  });

  it("should reject oversized ascii password", () => {
    const result = evaluatePasswordStrength("a".repeat(73));

    expect(result.meetsPolicy).toBe(false);
  });

  it("should reject oversized unicode password", () => {
    const result = evaluatePasswordStrength("😀".repeat(19));

    expect(result.meetsPolicy).toBe(false);
  });

  it("should accept maximum utf8 byte length", () => {
    const result = evaluatePasswordStrength("😀".repeat(18));

    expect(result.meetsPolicy).toBe(true);
  });

  it("should identify repeated passwords as weak", () => {
    const result = evaluatePasswordStrength("a".repeat(20));

    expect(result.meetsPolicy).toBe(true);
    expect(result.score).toBeLessThanOrEqual(2);
  });

  it("should identify a hard to guess password", () => {
    const result = evaluatePasswordStrength("R7!vQ2#kL9@mX4$pN8");

    expect(result.meetsPolicy).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(4);
  });

  it("should return a score within range", () => {
    const result = evaluatePasswordStrength("TestPassword123!");

    expect(result.score).toBeGreaterThanOrEqual(1);
    expect(result.score).toBeLessThanOrEqual(5);
  });

  it("should not expose the original password", () => {
    const password = "TestPassword123!";

    const result = evaluatePasswordStrength(password);

    expect(JSON.stringify(result)).not.toContain(password);
  });
});
