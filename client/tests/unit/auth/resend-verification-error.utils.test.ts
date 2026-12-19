import { describe, expect, it } from "vitest";

import { ApiError } from "../../../src/lib/http";

import { mapResendVerificationError } from "../../../src/features/core/auth/utils/resend-verification-error.utils";

function createHttpError(
  status: number,
  code: string,
  retryAfterSeconds?: number,
) {
  return new ApiError({
    kind: "http",
    status,
    code,
    message: "Internal backend message",

    ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
  });
}

describe("resend verification error mapping", () => {
  it("should handle unknown errors", () => {
    const result = mapResendVerificationError(new Error("Unexpected error"));

    expect(result.reason).toBe("unexpected");
  });

  it("should handle network errors", () => {
    const result = mapResendVerificationError(
      new ApiError({
        kind: "network",
        code: "NETWORK_ERROR",
        message: "Network error",
      }),
    );

    expect(result.reason).toBe("network");
    expect(result.cooldownSeconds).toBeUndefined();
  });

  it("should handle timeouts", () => {
    const result = mapResendVerificationError(
      new ApiError({
        kind: "timeout",
        code: "REQUEST_TIMEOUT",
        message: "Timeout",
      }),
    );

    expect(result.reason).toBe("timeout");
  });

  it("should handle csrf errors", () => {
    const result = mapResendVerificationError(
      createHttpError(403, "INVALID_CSRF_TOKEN"),
    );

    expect(result.reason).toBe("csrf");
  });

  it("should handle validation errors", () => {
    const result = mapResendVerificationError(
      createHttpError(400, "VALIDATION_ERROR"),
    );

    expect(result.reason).toBe("validation");

    expect(result.fieldError).toBe("Vui lòng nhập địa chỉ email hợp lệ.");
  });

  it("should use retry after for rate limits", () => {
    const result = mapResendVerificationError(
      createHttpError(429, "TOO_MANY_ATTEMPTS", 120),
    );

    expect(result.reason).toBe("rate-limited");
    expect(result.cooldownSeconds).toBe(120);
    expect(result.message).toContain("120 giây");
  });

  it("should use default rate limit cooldown", () => {
    const result = mapResendVerificationError(
      createHttpError(429, "TOO_MANY_ATTEMPTS"),
    );

    expect(result.cooldownSeconds).toBe(60);
  });

  it.each([-1, NaN, Infinity, 1.5])(
    "should reject invalid retry after %#",
    (value) => {
      const result = mapResendVerificationError(
        createHttpError(429, "TOO_MANY_ATTEMPTS", value),
      );

      expect(result.cooldownSeconds).toBe(60);
    },
  );

  it("should accept zero retry after", () => {
    const result = mapResendVerificationError(
      createHttpError(429, "TOO_MANY_ATTEMPTS", 0),
    );

    expect(result.cooldownSeconds).toBe(0);
  });

  it("should handle unavailable service", () => {
    const result = mapResendVerificationError(
      createHttpError(503, "RATE_LIMIT_UNAVAILABLE"),
    );

    expect(result.reason).toBe("service-unavailable");

    expect(result.cooldownSeconds).toBe(5);
  });

  it("should respect unavailable retry after", () => {
    const result = mapResendVerificationError(
      createHttpError(503, "RATE_LIMIT_UNAVAILABLE", 30),
    );

    expect(result.cooldownSeconds).toBe(30);
  });

  it("should handle server errors", () => {
    const result = mapResendVerificationError(
      createHttpError(500, "INTERNAL_ERROR"),
    );

    expect(result.reason).toBe("service-unavailable");
  });

  it("should not expose internal messages", () => {
    const result = mapResendVerificationError(
      createHttpError(500, "INTERNAL_ERROR"),
    );

    expect(JSON.stringify(result)).not.toContain("Internal backend message");
  });

  it("should not expose account existence", () => {
    const missing = mapResendVerificationError(
      createHttpError(404, "USER_NOT_FOUND"),
    );

    const verified = mapResendVerificationError(
      createHttpError(409, "EMAIL_ALREADY_VERIFIED"),
    );

    expect(missing).toEqual(verified);
  });
});
