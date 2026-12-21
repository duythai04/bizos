import { describe, expect, it } from "vitest";

import {
  parseUpdateProfileResponse,
  updateProfileResponseSchema,
} from "../../../../src/features/core/account/schemas/account-response.schemas";

import { profileFixture } from "../fixtures/user-profile.fixture";

describe("account response schemas", () => {
  it("should parse valid update profile response", () => {
    const profile = parseUpdateProfileResponse({
      ...profileFixture,

      phoneNumber: "0912345678",
    });

    expect(profile.fullName).toBe(profileFixture.fullName);

    expect(profile.phoneNumber).toBe("0912345678");
  });

  it("should accept nullable phone number", () => {
    expect(
      parseUpdateProfileResponse({
        ...profileFixture,

        phoneNumber: null,
      }).phoneNumber,
    ).toBeNull();
  });

  it("should freeze parsed profile", () => {
    const profile = parseUpdateProfileResponse(profileFixture);

    expect(Object.isFrozen(profile)).toBe(true);
  });

  it.each([
    null,

    {},

    {
      ...profileFixture,
      publicId: "invalid-id",
    },

    {
      ...profileFixture,
      fullName: "",
    },

    {
      ...profileFixture,
      email: "invalid-email",
    },

    {
      ...profileFixture,
      phoneNumber: "invalid-phone",
    },

    {
      ...profileFixture,
      status: "SUSPENDED",
    },

    {
      ...profileFixture,
      emailVerified: false,
    },

    {
      ...profileFixture,
      createdAt: "invalid-date",
    },
  ])("should reject malformed profile %#", (value) => {
    expect(updateProfileResponseSchema.safeParse(value).success).toBe(false);
  });

  it("should normalize invalid profile response", () => {
    expect(() => parseUpdateProfileResponse({})).toThrow(
      expect.objectContaining({
        name: "ApiError",

        kind: "invalid-response",

        code: "INVALID_PROFILE_RESPONSE",
      }),
    );
  });
});
