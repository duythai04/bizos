import { describe, expect, it } from "vitest";

import {
  requiresCsrfToken,
  shouldInvalidateCsrfToken,
  isInvalidCsrfError,
} from "../../../../src/lib/http/csrf/csrf.utils";

import { ApiError } from "../../../../src/lib/http/api-error";

describe("csrf protected methods", () => {
  it.each(["POST", "PUT", "PATCH", "DELETE", "post"])(
    "should protect %s",
    (method) => {
      expect(requiresCsrfToken(method)).toBe(true);
    },
  );

  it.each(["GET", "HEAD", "OPTIONS", "get"])(
    "should not protect %s",
    (method) => {
      expect(requiresCsrfToken(method)).toBe(false);
    },
  );
});

describe("csrf invalidation endpoints", () => {
  it.each([
    "/auth/login",
    "/auth/refresh",
    "/auth/logout",
    "/auth/logout-all",
    "/auth/reset-password",
    "/auth/login/",
  ])("should invalidate after %s", (endpoint) => {
    expect(shouldInvalidateCsrfToken(endpoint)).toBe(true);
  });

  it.each(["/auth/register", "/auth/csrf", "/users/me", "/coffee/products"])(
    "should preserve token after %s",
    (endpoint) => {
      expect(shouldInvalidateCsrfToken(endpoint)).toBe(false);
    },
  );
});

describe("csrf error detection", () => {
  it("should detect invalid csrf error", () => {
    const error = new ApiError({
      kind: "http",
      status: 403,
      code: "INVALID_CSRF_TOKEN",
      message: "Invalid CSRF token",
    });

    expect(isInvalidCsrfError(error)).toBe(true);
  });

  it("should ignore access denied error", () => {
    const error = new ApiError({
      kind: "http",
      status: 403,
      code: "ACCESS_DENIED",
      message: "Access denied",
    });

    expect(isInvalidCsrfError(error)).toBe(false);
  });

  it("should ignore unauthorized error", () => {
    const error = new ApiError({
      kind: "http",
      status: 401,
      code: "UNAUTHORIZED",
      message: "Unauthorized",
    });

    expect(isInvalidCsrfError(error)).toBe(false);
  });

  it("should ignore unknown error", () => {
    expect(isInvalidCsrfError(new Error("Unknown"))).toBe(false);
  });
});
