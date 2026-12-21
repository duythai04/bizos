import { describe, expect, it } from "vitest";

import { ApiError } from "../../../../../src/lib/http/api-error";

import {
  createSessionError,
  createUncertainSessionError,
  getSessionManagementError,
  isSessionRequestCancelled,
} from "../../../../../src/features/core/auth/sessions/utils/session-error.utils";

describe("session error utilities", () => {
  it("should create normalized error", () => {
    expect(createSessionError("network", "Network unavailable")).toEqual({
      reason: "network",

      message: "Network unavailable",

      retryAfterSeconds: null,
    });
  });

  it("should create uncertain mutation error", () => {
    expect(createUncertainSessionError().reason).toBe("uncertain");
  });

  it.each([
    {
      httpStatus: 401,
      code: "UNAUTHORIZED",
      expected: "unauthorized",
    },
    {
      httpStatus: 403,
      code: "ACCESS_DENIED",
      expected: "forbidden",
    },
    {
      httpStatus: 403,
      code: "INVALID_CSRF_TOKEN",
      expected: "csrf",
    },
    {
      httpStatus: 404,
      code: "SESSION_NOT_FOUND",
      expected: "not-found",
    },
    {
      httpStatus: 500,
      code: "INTERNAL_SERVER_ERROR",
      expected: "server",
    },
  ])("should normalize $code", ({ httpStatus, code, expected }) => {
    const error = new ApiError({
      kind: "http",

      status: httpStatus,

      code,

      message: "Test error",
    });

    expect(getSessionManagementError(error).reason).toBe(expected);
  });

  it("should normalize network failure", () => {
    expect(
      getSessionManagementError(
        new ApiError({
          kind: "network",

          code: "NETWORK_ERROR",

          message: "Network error",
        }),
      ).reason,
    ).toBe("network");
  });

  it("should normalize timeout failure", () => {
    expect(
      getSessionManagementError(
        new ApiError({
          kind: "timeout",

          code: "TIMEOUT",

          message: "Timeout",
        }),
      ).reason,
    ).toBe("timeout");
  });

  it("should preserve retry after duration", () => {
    expect(
      getSessionManagementError(
        new ApiError({
          kind: "http",

          status: 429,

          code: "RATE_LIMIT_EXCEEDED",

          message: "Rate limited",

          retryAfterSeconds: 30,
        }),
      ),
    ).toMatchObject({
      reason: "rate-limited",

      retryAfterSeconds: 30,
    });
  });

  it("should normalize invalid response", () => {
    expect(
      getSessionManagementError(
        new ApiError({
          kind: "invalid-response",

          code: "INVALID_AUTH_RESPONSE",

          message: "Invalid response",
        }),
      ).reason,
    ).toBe("invalid-response");
  });

  it("should mark mutation network failure as uncertain", () => {
    expect(
      getSessionManagementError(
        new ApiError({
          kind: "network",

          code: "NETWORK_ERROR",

          message: "Network error",
        }),

        true,
      ).reason,
    ).toBe("uncertain");
  });

  it("should normalize unknown errors", () => {
    expect(getSessionManagementError(new Error("Unknown error")).reason).toBe(
      "unknown",
    );
  });

  it("should detect cancelled API request", () => {
    expect(
      isSessionRequestCancelled(
        new ApiError({
          kind: "cancelled",

          code: "REQUEST_CANCELLED",

          message: "Cancelled",
        }),
      ),
    ).toBe(true);
  });

  it("should detect abort error", () => {
    const error = new Error("Cancelled");

    error.name = "AbortError";

    expect(isSessionRequestCancelled(error)).toBe(true);
  });
});
