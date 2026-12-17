import { describe, expect, it } from "vitest";

import {
  getUtf8ByteLength,
  getUnicodeCodePointLength,
  normalizeEmail,
  normalizeFullName,
  isBlank,
  isPasswordWithinByteLimit,
  hasMinimumPasswordLength,
} from "../../../src/features/core/auth/utils/auth-validation.utils";

describe("utf8 byte length", () => {
  it.each([
    ["", 0],
    ["abc", 3],
    ["é", 2],
    ["Việt", 6],
    ["日本語", 9],
    ["😀", 4],
    ["😀😀😀", 12],
  ])("should count utf8 bytes", (value, expected) => {
    expect(getUtf8ByteLength(value)).toBe(expected);
  });
});

describe("unicode code point length", () => {
  it.each([
    ["", 0],
    ["abc", 3],
    ["Việt", 4],
    ["日本語", 3],
    ["😀", 1],
    ["😀😀😀", 3],
  ])("should count code points", (value, expected) => {
    expect(getUnicodeCodePointLength(value)).toBe(expected);
  });
});

describe("email normalization", () => {
  it.each([
    ["USER@EXAMPLE.COM", "user@example.com"],
    [" user@example.com ", "user@example.com"],
    ["  USER@EXAMPLE.COM  ", "user@example.com"],
    ["user@example.com", "user@example.com"],
  ])("should normalize email", (value, expected) => {
    expect(normalizeEmail(value)).toBe(expected);
  });
});

describe("full name normalization", () => {
  it.each([
    [" Nguyễn Văn A ", "Nguyễn Văn A"],
    ["  Test User  ", "Test User"],
    ["Nguyễn  Văn A", "Nguyễn  Văn A"],
  ])("should normalize full name", (value, expected) => {
    expect(normalizeFullName(value)).toBe(expected);
  });
});

describe("blank validation", () => {
  it.each([
    ["", true],
    [" ", true],
    ["\t\n", true],
    ["abc", false],
    [" abc ", false],
  ])("should detect blank value", (value, expected) => {
    expect(isBlank(value)).toBe(expected);
  });
});

describe("password byte limit", () => {
  it.each([
    ["a".repeat(71), true],
    ["a".repeat(72), true],
    ["a".repeat(73), false],
    ["😀".repeat(18), true],
    ["😀".repeat(19), false],
    ["é".repeat(36), true],
    ["é".repeat(37), false],
  ])("should enforce byte limit", (value, expected) => {
    expect(isPasswordWithinByteLimit(value)).toBe(expected);
  });
});

describe("minimum password length", () => {
  it.each([
    ["a".repeat(11), false],
    ["a".repeat(12), true],
    ["a".repeat(13), true],
    ["😀".repeat(11), false],
    ["😀".repeat(12), true],
  ])("should enforce code point length", (value, expected) => {
    expect(hasMinimumPasswordLength(value)).toBe(expected);
  });
});
