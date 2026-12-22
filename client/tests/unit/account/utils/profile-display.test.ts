import { describe, expect, it } from "vitest";

import {
  formatProfileDate,
  formatProfilePhone,
  getAccountInitials,
} from "../../../../src/features/core/account/utils/profile-display";

describe("profile display utilities", () => {
  it("should format valid date", () => {
    const value = "2026-12-21T08:00:00Z";

    const expected = new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "medium",

      timeStyle: "short",
    }).format(new Date(value));

    expect(formatProfileDate(value)).toBe(expected);
  });

  it.each([null, "", "invalid-date"])(
    "should handle missing or invalid date %s",
    (value) => {
      expect(formatProfileDate(value)).toBe("Chưa có thông tin");
    },
  );

  it("should display phone number", () => {
    expect(formatProfilePhone("0912345678")).toBe("0912345678");
  });

  it("should trim phone number", () => {
    expect(formatProfilePhone(" 0912345678 ")).toBe("0912345678");
  });

  it.each([null, "", "   "])(
    "should handle missing phone number %s",
    (value) => {
      expect(formatProfilePhone(value)).toBe("Chưa cập nhật");
    },
  );
});

describe("account initials", () => {
  it.each([
    ["BizOS Test Owner", "BO"],

    ["Lường Duy Thái", "LT"],

    ["  nguyễn   văn   an  ", "NA"],

    ["Thái", "T"],

    ["Đỗ", "Đ"],

    ["", ""],

    [" \t\n ", ""],

    ["a\u0301nh Dương", "ÁD"],
  ])(
    "should convert %s to %s",

    (fullName, expected) => {
      expect(getAccountInitials(fullName)).toBe(expected);
    },
  );
});
