import { describe, expect, it } from "vitest";

import { ApiError, isApiError } from "../../../src/lib/http/api-error";

function createHttpError(status: number, code = "TEST_ERROR"): ApiError {
  return new ApiError({
    kind: "http",
    status,
    code,
    message: "Test error",
  });
}

describe("api error", () => {
  it("should extend native error", () => {
    const error = createHttpError(400);

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.name).toBe("ApiError");
  });

  it("should preserve error metadata", () => {
    const error = new ApiError({
      kind: "http",
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      path: "/api/v1/auth/register",
      timestamp: "2026-12-17T12:00:00Z",
    });

    expect(error.kind).toBe("http");
    expect(error.status).toBe(400);
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.message).toBe("Validation failed");
    expect(error.path).toBe("/api/v1/auth/register");
    expect(error.timestamp).toBe("2026-12-17T12:00:00Z");
  });

  it("should identify unauthorized error", () => {
    expect(createHttpError(401).isUnauthorized).toBe(true);

    expect(createHttpError(403).isUnauthorized).toBe(false);
  });

  it("should identify forbidden error", () => {
    expect(createHttpError(403).isForbidden).toBe(true);
  });

  it("should identify validation error", () => {
    expect(createHttpError(400, "VALIDATION_ERROR").isValidationError).toBe(
      true,
    );
  });

  it("should identify rate limit error", () => {
    const error = new ApiError({
      kind: "http",
      status: 429,
      code: "TOO_MANY_ATTEMPTS",
      message: "Too many attempts",
      retryAfterSeconds: 60,
    });

    expect(error.isRateLimited).toBe(true);
    expect(error.retryAfterSeconds).toBe(60);
  });

  it("should identify server errors", () => {
    expect(createHttpError(500).isServerError).toBe(true);

    expect(createHttpError(503).isServerError).toBe(true);

    expect(createHttpError(400).isServerError).toBe(false);
  });

  it("should identify network errors", () => {
    const error = new ApiError({
      kind: "network",
      code: "NETWORK_ERROR",
      message: "Network unavailable",
    });

    expect(error.isNetworkError).toBe(true);
    expect(error.status).toBeUndefined();
  });

  it("should identify timeout errors", () => {
    const error = new ApiError({
      kind: "timeout",
      code: "REQUEST_TIMEOUT",
      message: "Request timed out",
    });

    expect(error.isTimeout).toBe(true);
  });

  it("should identify cancelled requests", () => {
    const error = new ApiError({
      kind: "cancelled",
      code: "REQUEST_CANCELLED",
      message: "Request cancelled",
    });

    expect(error.isCancelled).toBe(true);
  });

  it("should return field validation message", () => {
    const error = new ApiError({
      kind: "http",
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      errors: [
        {
          field: "email",
          message: "Invalid email address",
        },
      ],
    });

    expect(error.getFieldError("email")).toBe("Invalid email address");

    expect(error.getFieldError("password")).toBeUndefined();
  });

  it("should default to empty validation errors", () => {
    expect(createHttpError(500).errors).toEqual([]);
  });

  it("should copy and freeze validation errors", () => {
    const errors = [
      {
        field: "email",
        message: "Invalid email",
      },
    ];

    const error = new ApiError({
      kind: "http",
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      errors,
    });

    errors[0].message = "Changed message";

    expect(error.errors[0].message).toBe("Invalid email");

    expect(Object.isFrozen(error.errors)).toBe(true);
    expect(Object.isFrozen(error.errors[0])).toBe(true);
  });

  it("should identify api error instances", () => {
    expect(isApiError(createHttpError(400))).toBe(true);
    expect(isApiError(new Error("Unknown"))).toBe(false);
    expect(isApiError(null)).toBe(false);
    expect(isApiError("Error")).toBe(false);
  });
});
