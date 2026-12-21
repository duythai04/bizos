import { describe, expect, it } from "vitest";

import {
  updateProfileSchema,
  updateProfileRequestSchema,
} from "../../../../src/features/core/account/schemas/update-profile.schema";

describe("update profile schema", () => {
  it("should accept valid profile form", () => {
    expect(
      updateProfileSchema.parse({
        fullName: "Lường Duy Thái",

        phoneNumber: "0912345678",
      }),
    ).toEqual({
      fullName: "Lường Duy Thái",

      phoneNumber: "0912345678",
    });
  });

  it("should normalize whitespace", () => {
    expect(
      updateProfileSchema.parse({
        fullName: "  Lường Duy Thái  ",

        phoneNumber: " 0912345678 ",
      }),
    ).toEqual({
      fullName: "Lường Duy Thái",

      phoneNumber: "0912345678",
    });
  });

  it.each(["", "   ", "\t"])(
    "should normalize blank phone number %s",
    (phoneNumber) => {
      expect(
        updateProfileSchema.parse({
          fullName: "BizOS Test Owner",

          phoneNumber,
        }).phoneNumber,
      ).toBeNull();
    },
  );

  it("should accept null phone number in api request", () => {
    expect(
      updateProfileRequestSchema.safeParse({
        fullName: "BizOS Test Owner",

        phoneNumber: null,
      }).success,
    ).toBe(true);
  });

  it.each(["0912345678", "+84912345678"])(
    "should accept valid phone %s",
    (phoneNumber) => {
      expect(
        updateProfileSchema.safeParse({
          fullName: "BizOS Test Owner",

          phoneNumber,
        }).success,
      ).toBe(true);
    },
  );

  it.each(["", " ", "A", "A".repeat(151), "Duy\nThái"])(
    "should reject invalid full name %s",
    (fullName) => {
      expect(
        updateProfileSchema.safeParse({
          fullName,

          phoneNumber: "",
        }).success,
      ).toBe(false);
    },
  );

  it("should accept maximum full name length", () => {
    expect(
      updateProfileSchema.safeParse({
        fullName: "A".repeat(150),

        phoneNumber: "",
      }).success,
    ).toBe(true);
  });

  it.each([
    "123",
    "abc123",
    "0912-345-678",
    "++84912345678",
    "1234567890123456",
    "09 12345678",
  ])("should reject invalid phone %s", (phoneNumber) => {
    expect(
      updateProfileSchema.safeParse({
        fullName: "BizOS Test Owner",

        phoneNumber,
      }).success,
    ).toBe(false);
  });

  it("should reject missing full name", () => {
    expect(
      updateProfileSchema.safeParse({
        phoneNumber: "",
      }).success,
    ).toBe(false);
  });

  it("should reject missing phone number in api request", () => {
    expect(
      updateProfileRequestSchema.safeParse({
        fullName: "BizOS Test Owner",
      }).success,
    ).toBe(false);
  });

  it("should require string phone input in form", () => {
    expect(
      updateProfileSchema.safeParse({
        fullName: "BizOS Test Owner",

        phoneNumber: null,
      }).success,
    ).toBe(false);
  });

  it("should remove unauthorized fields", () => {
    const result = updateProfileRequestSchema.parse({
      fullName: "BizOS Test Owner",

      phoneNumber: null,

      email: "another@bizos.local",

      status: "ACTIVE",

      avatarUrl: "https://example.com/avatar.png",
    });

    expect(result).toEqual({
      fullName: "BizOS Test Owner",

      phoneNumber: null,
    });
  });
});
