import { describe, expect, it } from "vitest";

import {
  changePasswordResponseSchema,
  parseChangePasswordResponse,
} from "../../../../src/features/core/account/schemas/change-password-response.schema";

const validResponse = {
  passwordChanged: true,

  revokedSessions: 2,

  reauthenticationRequired: true,
};

describe("change password response schema", () => {
  it("should accept a valid response", () => {
    expect(parseChangePasswordResponse(validResponse)).toEqual(validResponse);
  });

  it("should accept one revoked session", () => {
    const response = {
      ...validResponse,

      revokedSessions: 1,
    };

    expect(parseChangePasswordResponse(response)).toEqual(response);
  });

  it.each([
    {
      label: "empty response",
      value: {},
    },
    {
      label: "null response",
      value: null,
    },
    {
      label: "unsuccessful password change",
      value: {
        ...validResponse,

        passwordChanged: false,
      },
    },
    {
      label: "zero revoked sessions",
      value: {
        ...validResponse,

        revokedSessions: 0,
      },
    },
    {
      label: "negative revoked sessions",
      value: {
        ...validResponse,

        revokedSessions: -1,
      },
    },
    {
      label: "fractional revoked sessions",
      value: {
        ...validResponse,

        revokedSessions: 1.5,
      },
    },
    {
      label: "string revoked sessions",
      value: {
        ...validResponse,

        revokedSessions: "2",
      },
    },
    {
      label: "missing reauthentication requirement",
      value: {
        passwordChanged: true,

        revokedSessions: 2,
      },
    },
    {
      label: "false reauthentication requirement",
      value: {
        ...validResponse,

        reauthenticationRequired: false,
      },
    },
  ])("should reject $label", ({ value }) => {
    expect(changePasswordResponseSchema.safeParse(value).success).toBe(false);
  });

  it("should normalize invalid response errors", () => {
    expect(() => parseChangePasswordResponse({})).toThrow(
      expect.objectContaining({
        kind: "invalid-response",

        code: "INVALID_CHANGE_PASSWORD_RESPONSE",
      }),
    );
  });

  it("should remove unexpected response fields", () => {
    const response = parseChangePasswordResponse({
      ...validResponse,

      unexpectedField: "unexpected-value",
    });

    expect(response).toEqual(validResponse);
  });

  it("should return an immutable response", () => {
    const response = parseChangePasswordResponse(validResponse);

    expect(Object.isFrozen(response)).toBe(true);
  });
});
