import { describe, expect, it } from "vitest";

import { ApiError } from "../../../src/lib/http";

import { mapVerificationError } from "../../../src/features/core/auth/utils/verification-error.utils";

function createHttpError(status: number, code: string) {
  return new ApiError({
    kind: "http",
    status,
    code,
    message: "Internal backend message",
  });
}

describe("verification error mapping", () => {
  it("should handle unknown errors", () => {
    const result = mapVerificationError(new Error("Unexpected error"));

    expect(result.reason).toBe("unexpected");
    expect(result.retryable).toBe(false);
  });

  it("should handle invalid tokens", () => {
    const result = mapVerificationError(createHttpError(400, "INVALID_TOKEN"));

    expect(result.reason).toBe("invalid-token");
    expect(result.retryable).toBe(false);
  });

  it("should handle validation errors", () => {
    const result = mapVerificationError(
      createHttpError(400, "VALIDATION_ERROR"),
    );

    expect(result.reason).toBe("invalid-token");
    expect(result.retryable).toBe(false);
  });

  it("should handle csrf errors", () => {
    const result = mapVerificationError(
      createHttpError(403, "INVALID_CSRF_TOKEN"),
    );

    expect(result.reason).toBe("csrf");
    expect(result.retryable).toBe(true);
  });

  it("should handle rate limiting", () => {
    const result = mapVerificationError(
      createHttpError(429, "TOO_MANY_ATTEMPTS"),
    );

    expect(result.reason).toBe("rate-limited");
    expect(result.retryable).toBe(true);
  });

  it("should include retry after seconds", () => {
    const result = mapVerificationError(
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

  it("should handle unavailable service", () => {
    const result = mapVerificationError(
      createHttpError(503, "RATE_LIMIT_UNAVAILABLE"),
    );

    expect(result.reason).toBe("service-unavailable");

    expect(result.retryable).toBe(true);
  });

  it("should handle server errors", () => {
    const result = mapVerificationError(createHttpError(500, "INTERNAL_ERROR"));

    expect(result.reason).toBe("service-unavailable");
  });

  it("should handle network errors", () => {
    const result = mapVerificationError(
      new ApiError({
        kind: "network",
        code: "NETWORK_ERROR",
        message: "Network error",
      }),
    );

    expect(result.reason).toBe("network");
    expect(result.retryable).toBe(true);
  });

  it("should handle timeouts", () => {
    const result = mapVerificationError(
      new ApiError({
        kind: "timeout",
        code: "REQUEST_TIMEOUT",
        message: "Timeout",
      }),
    );

    expect(result.reason).toBe("timeout");
    expect(result.retryable).toBe(true);
  });

  it("should handle unexpected http errors", () => {
    const result = mapVerificationError(createHttpError(403, "ACCESS_DENIED"));

    expect(result.reason).toBe("unexpected");
    expect(result.retryable).toBe(false);
  });

  it("should not expose backend error messages", () => {
    const result = mapVerificationError(
      new ApiError({
        kind: "http",
        status: 500,
        code: "INTERNAL_ERROR",
        message: "SQLException sensitive information",
      }),
    );

    expect(JSON.stringify(result)).not.toContain("SQLException");
  });

  it("should not claim a specific token failure", () => {
    const result = mapVerificationError(createHttpError(400, "INVALID_TOKEN"));

    expect(result.message).toContain("không hợp lệ");

    expect(result.message).toContain("hết hạn");

    expect(result.message).toContain("đã được sử dụng");
  });
});
