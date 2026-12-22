import { describe, expect, it } from "vitest";

import { ApiError } from "../../../../src/lib/http/api-error";

import { getChangePasswordError } from "../../../../src/features/core/account/utils/change-password-error";

describe("change password error handling", () => {
  it.each([
    {
      status: 400,
      code: "INVALID_CURRENT_PASSWORD",
      expected: "invalid-current-password",
    },
    {
      status: 400,
      code: "PASSWORD_UNCHANGED",
      expected: "password-unchanged",
    },
    {
      status: 400,
      code: "PASSWORD_MISMATCH",
      expected: "password-mismatch",
    },
    {
      status: 400,
      code: "INVALID_PASSWORD",
      expected: "invalid-password",
    },
    {
      status: 401,
      code: "UNAUTHORIZED",
      expected: "unauthorized",
    },
    {
      status: 403,
      code: "FORBIDDEN",
      expected: "forbidden",
    },
    {
      status: 503,
      code: "RATE_LIMIT_UNAVAILABLE",
      expected: "rate-limit-unavailable",
    },
  ])("should normalize $code", ({ status, code, expected }) => {
    const error = getChangePasswordError(
      new ApiError({
        kind: "http",

        status,

        code,

        message: "Request rejected",
      }),
    );

    expect(error.kind).toBe(expected);

    expect(error.outcome).toBe("rejected");
  });

  it("should normalize validation field aliases", () => {
    const error = getChangePasswordError(
      new ApiError({
        kind: "http",

        status: 400,

        code: "VALIDATION_ERROR",

        message: "Validation failed",

        errors: [
          {
            field: "currentPasswordByteLengthValid",

            message: "Invalid byte length",
          },
          {
            field: "newPassword",

            message: "Invalid password",
          },
        ],
      }),
    );

    expect(error.fieldErrors).toHaveProperty("currentPassword");

    expect(error.fieldErrors).toHaveProperty("newPassword");
  });

  it("should ignore unknown validation fields", () => {
    const error = getChangePasswordError(
      new ApiError({
        kind: "http",

        status: 400,

        code: "VALIDATION_ERROR",

        message: "Invalid request",

        errors: [
          {
            field: "unexpectedField",

            message: "Unexpected value",
          },
        ],
      }),
    );

    expect(error.fieldErrors).toEqual({});
  });

  it("should preserve retry-after duration", () => {
    const error = getChangePasswordError(
      new ApiError({
        kind: "http",

        status: 429,

        code: "TOO_MANY_ATTEMPTS",

        message: "Too many attempts",

        retryAfterSeconds: 120,
      }),
    );

    expect(error.kind).toBe("rate-limit");

    expect(error.retryAfterSeconds).toBe(120);
  });

  it("should provide a fallback rate limit duration", () => {
    const error = getChangePasswordError(
      new ApiError({
        kind: "http",

        status: 429,

        code: "TOO_MANY_ATTEMPTS",

        message: "Too many attempts",
      }),
    );

    expect(error.retryAfterSeconds).toBe(60);
  });

  it.each(["network", "timeout", "cancelled", "invalid-response"] as const)(
    "should treat %s as an uncertain outcome",
    (kind) => {
      const error = getChangePasswordError(
        new ApiError({
          kind,

          code: "REQUEST_FAILED",

          message: "Request failed",
        }),
      );

      expect(error.outcome).toBe("unknown");
    },
  );

  it("should treat server failure as uncertain", () => {
    const error = getChangePasswordError(
      new ApiError({
        kind: "http",

        status: 500,

        code: "INTERNAL_SERVER_ERROR",

        message: "Server error",
      }),
    );

    expect(error.kind).toBe("server");

    expect(error.outcome).toBe("unknown");
  });

  it("should handle unexpected exceptions", () => {
    const error = getChangePasswordError(new Error("Unexpected exception"));

    expect(error.kind).toBe("unknown");

    expect(error.outcome).toBe("unknown");
  });
});
