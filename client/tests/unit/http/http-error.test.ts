import {
  describe,
  expect,
  it,
} from "vitest";

import {
  AxiosError,
  AxiosHeaders,
  CanceledError,
} from "axios";

import { ApiError } from "../../../src/lib/http/api-error";

import {
  normalizeHttpError,
  parseRetryAfter,
} from "../../../src/lib/http/http-error";

function createAxiosHttpError(
  status: number,
  data: unknown,
  headers: Record<string, string> = {},
): AxiosError {
  const config = {
    headers: new AxiosHeaders(),
  };

  return new AxiosError(
    "Request failed",
    "ERR_BAD_REQUEST",
    config,
    undefined,
    {
      status,
      statusText: "Error",
      data,
      headers,
      config,
    },
  );
}

describe("retry after parser", () => {
  it("should parse seconds", () => {
    expect(parseRetryAfter("60")).toBe(60);
  });

  it("should parse numeric seconds", () => {
    expect(parseRetryAfter(30)).toBe(30);
  });

  it("should parse zero seconds", () => {
    expect(parseRetryAfter("0")).toBe(0);
  });

  it("should parse http date", () => {
    const now = Date.UTC(2026, 11, 17, 12, 0, 0);

    const retryDate = new Date(
      now + 60_000,
    ).toUTCString();

    expect(
      parseRetryAfter(retryDate, now),
    ).toBe(60);
  });

  it("should return zero for past date", () => {
    const now = Date.UTC(2026, 11, 17, 12, 0, 0);

    const retryDate = new Date(
      now - 60_000,
    ).toUTCString();

    expect(
      parseRetryAfter(retryDate, now),
    ).toBe(0);
  });

  it.each([
    undefined,
    null,
    "",
    "invalid",
    "-1",
    "1.5",
    "999999999999999999999999",
  ])("should reject invalid value %s", (value) => {
    expect(
      parseRetryAfter(value),
    ).toBeUndefined();
  });
});

describe("http error normalization", () => {
  it("should preserve existing api error", () => {
    const error = new ApiError({
      kind: "http",
      status: 400,
      code: "INVALID_TOKEN",
      message: "Invalid token",
    });

    expect(
      normalizeHttpError(error),
    ).toBe(error);
  });

  it("should normalize cancellation", () => {
    const error = normalizeHttpError(
      new CanceledError(),
    );

    expect(error.kind).toBe("cancelled");
    expect(error.code).toBe("REQUEST_CANCELLED");
  });

  it.each([
    "ECONNABORTED",
    "ETIMEDOUT",
  ])("should normalize timeout %s", (code) => {
    const error = normalizeHttpError(
      new AxiosError("Timeout", code),
    );

    expect(error.kind).toBe("timeout");
    expect(error.code).toBe("REQUEST_TIMEOUT");
  });

  it("should normalize network error", () => {
    const error = normalizeHttpError(
      new AxiosError(
        "Network Error",
        "ERR_NETWORK",
      ),
    );

    expect(error.kind).toBe("network");
    expect(error.code).toBe("NETWORK_ERROR");
  });

  it("should normalize backend error response", () => {
    const error = normalizeHttpError(
      createAxiosHttpError(401, {
        success: false,
        code: "INVALID_CREDENTIALS",
        message: "Invalid credentials",
        path: "/api/v1/auth/login",
        errors: [],
        timestamp: "2026-12-17T12:00:00Z",
      }),
    );

    expect(error.kind).toBe("http");
    expect(error.status).toBe(401);
    expect(error.code).toBe("INVALID_CREDENTIALS");
    expect(error.isUnauthorized).toBe(true);
  });

  it("should preserve validation errors", () => {
    const error = normalizeHttpError(
      createAxiosHttpError(400, {
        success: false,
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        path: "/api/v1/auth/register",
        errors: [
          {
            field: "email",
            message: "Invalid email",
          },
        ],
        timestamp: "2026-12-17T12:00:00Z",
      }),
    );

    expect(
      error.getFieldError("email"),
    ).toBe("Invalid email");
  });

  it("should preserve retry after header", () => {
    const error = normalizeHttpError(
      createAxiosHttpError(
        429,
        {
          success: false,
          code: "TOO_MANY_ATTEMPTS",
          message: "Too many attempts",
          path: "/api/v1/auth/login",
          errors: [],
          timestamp: "2026-12-17T12:00:00Z",
        },
        {
          "retry-after": "60",
        },
      ),
    );

    expect(error.isRateLimited).toBe(true);
    expect(error.retryAfterSeconds).toBe(60);
  });

  it("should normalize non-json response", () => {
    const error = normalizeHttpError(
      createAxiosHttpError(
        502,
        "<html>Bad Gateway</html>",
      ),
    );

    expect(error.status).toBe(502);
    expect(error.code).toBe("HTTP_502");
    expect(error.isServerError).toBe(true);
  });

  it("should normalize unknown error", () => {
    const error = normalizeHttpError(
      new Error("Unexpected internal error"),
    );

    expect(error.kind).toBe("unknown");
    expect(error.code).toBe("UNKNOWN_ERROR");
  });

  it("should not expose axios request configuration", () => {
    const original = createAxiosHttpError(
      401,
      null,
    );

    const error = normalizeHttpError(original);

    expect(error).not.toHaveProperty("config");
    expect(error).not.toHaveProperty("request");
    expect(error).not.toHaveProperty("response");
    expect(error).not.toHaveProperty("cause");
  });
});