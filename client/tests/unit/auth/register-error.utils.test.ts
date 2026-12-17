import { describe, expect, it } from "vitest";

import { ApiError } from "../../../src/lib/http";

import { mapRegisterError } from "../../../src/features/core/auth/utils/register-error.utils";

function createHttpError(status: number, code: string) {
  return new ApiError({
    kind: "http",
    status,
    code,
    message: "Internal backend message",
  });
}

describe("register error mapping", () => {
  it("should handle unknown errors", () => {
    const result = mapRegisterError(new Error("Unknown error"));

    expect(result.message).not.toBeNull();
    expect(result.fieldErrors).toEqual({});
  });

  it("should handle cancelled requests", () => {
    const result = mapRegisterError(
      new ApiError({
        kind: "cancelled",
        code: "REQUEST_CANCELLED",
        message: "Cancelled",
      }),
    );

    expect(result.message).toBeNull();
    expect(result.fieldErrors).toEqual({});
  });

  it("should handle network errors", () => {
    const result = mapRegisterError(
      new ApiError({
        kind: "network",
        code: "NETWORK_ERROR",
        message: "Network error",
      }),
    );

    expect(result.message).toContain("kết nối mạng");
  });

  it("should handle request timeout", () => {
    const result = mapRegisterError(
      new ApiError({
        kind: "timeout",
        code: "REQUEST_TIMEOUT",
        message: "Timeout",
      }),
    );

    expect(result.message).toContain("kiểm tra email");
  });

  it("should map duplicate email", () => {
    const result = mapRegisterError(
      createHttpError(409, "EMAIL_ALREADY_EXISTS"),
    );

    expect(result.fieldErrors.email).toBe("Địa chỉ email này đã được đăng ký.");
  });

  it("should map password mismatch", () => {
    const result = mapRegisterError(createHttpError(400, "PASSWORD_MISMATCH"));

    expect(result.fieldErrors.confirmPassword).toBeDefined();
  });

  it("should map invalid password", () => {
    const result = mapRegisterError(createHttpError(400, "INVALID_PASSWORD"));

    expect(result.fieldErrors.password).toBeDefined();
  });

  it("should map csrf errors", () => {
    const result = mapRegisterError(createHttpError(403, "INVALID_CSRF_TOKEN"));

    expect(result.message).toContain("Phiên bảo mật");
  });

  it("should map forbidden errors", () => {
    const result = mapRegisterError(createHttpError(403, "ACCESS_DENIED"));

    expect(result.message).toContain("không được phép");
  });

  it("should map rate limit errors", () => {
    const result = mapRegisterError(createHttpError(429, "TOO_MANY_ATTEMPTS"));

    expect(result.message).toContain("quá nhiều yêu cầu");
  });

  it("should include retry after seconds", () => {
    const result = mapRegisterError(
      new ApiError({
        kind: "http",
        status: 429,
        code: "TOO_MANY_ATTEMPTS",
        message: "Rate limited",
        retryAfterSeconds: 60,
      }),
    );

    expect(result.message).toContain("60 giây");
  });

  it("should map unavailable service", () => {
    const result = mapRegisterError(
      createHttpError(503, "RATE_LIMIT_UNAVAILABLE"),
    );

    expect(result.message).toContain("tạm gián đoạn");
  });

  it("should map internal server errors", () => {
    const result = mapRegisterError(createHttpError(500, "INTERNAL_ERROR"));

    expect(result.message).toContain("sự cố");
  });

  it("should map bad request", () => {
    const result = mapRegisterError(createHttpError(400, "BAD_REQUEST"));

    expect(result.message).toContain("không hợp lệ");
  });

  it("should map known validation fields", () => {
    const result = mapRegisterError(
      new ApiError({
        kind: "http",
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        errors: [
          {
            field: "email",
            message: "Invalid email",
          },
          {
            field: "password",
            message: "Invalid password",
          },
        ],
      }),
    );

    expect(result.fieldErrors.email).toBeDefined();
    expect(result.fieldErrors.password).toBeDefined();
  });

  it("should ignore unknown validation fields", () => {
    const result = mapRegisterError(
      new ApiError({
        kind: "http",
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        errors: [
          {
            field: "role",
            message: "Invalid role",
          },
          {
            field: "__proto__",
            message: "Invalid field",
          },
        ],
      }),
    );

    expect(result.fieldErrors).toEqual({});
  });

  it("should not expose internal error messages", () => {
    const result = mapRegisterError(
      new ApiError({
        kind: "http",
        status: 500,
        code: "INTERNAL_ERROR",
        message: "SQLException database credentials",
      }),
    );

    expect(JSON.stringify(result)).not.toContain("SQLException");
  });

  it("should handle unexpected http errors", () => {
    const result = mapRegisterError(createHttpError(418, "UNEXPECTED_ERROR"));

    expect(result.message).not.toBeNull();
  });
});
