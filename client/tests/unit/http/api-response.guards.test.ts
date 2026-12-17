import { describe, expect, it } from "vitest";

import {
  isApiResponse,
  isApiErrorResponse,
  isValidationError,
} from "../../../src/lib/http/api-response.guards";

const successResponse = {
  success: true,
  code: "SUCCESS",
  message: "Request completed successfully",
  data: {
    publicId: "test-public-id",
  },
  timestamp: "2026-12-17T12:00:00Z",
};

const errorResponse = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Validation failed",
  path: "/api/v1/auth/register",
  errors: [
    {
      field: "email",
      message: "Invalid email address",
    },
  ],
  timestamp: "2026-12-17T12:00:00Z",
};

describe("api success response guard", () => {
  it("should accept valid success response", () => {
    expect(isApiResponse(successResponse)).toBe(true);
  });

  it("should accept null response data", () => {
    expect(
      isApiResponse({
        ...successResponse,
        data: null,
      }),
    ).toBe(true);
  });

  it("should reject missing data", () => {
    expect(
      isApiResponse({
        success: true,
        code: "SUCCESS",
        message: "Success",
        timestamp: successResponse.timestamp,
      }),
    ).toBe(false);
  });

  it("should reject invalid success flag", () => {
    expect(
      isApiResponse({
        ...successResponse,
        success: "true",
      }),
    ).toBe(false);
  });

  it("should reject invalid response code", () => {
    expect(
      isApiResponse({
        ...successResponse,
        code: 200,
      }),
    ).toBe(false);
  });

  it("should reject invalid response message", () => {
    expect(
      isApiResponse({
        ...successResponse,
        message: null,
      }),
    ).toBe(false);
  });

  it("should reject invalid timestamp type", () => {
    expect(
      isApiResponse({
        ...successResponse,
        timestamp: 123,
      }),
    ).toBe(false);
  });

  it("should reject error response", () => {
    expect(isApiResponse(errorResponse)).toBe(false);
  });

  it("should reject non-object values", () => {
    expect(isApiResponse(null)).toBe(false);
    expect(isApiResponse(undefined)).toBe(false);
    expect(isApiResponse([])).toBe(false);
    expect(isApiResponse("response")).toBe(false);
  });
});

describe("api error response guard", () => {
  it("should accept valid error response", () => {
    expect(isApiErrorResponse(errorResponse)).toBe(true);
  });

  it("should accept empty validation errors", () => {
    expect(
      isApiErrorResponse({
        ...errorResponse,
        errors: [],
      }),
    ).toBe(true);
  });

  it("should reject success response", () => {
    expect(isApiErrorResponse(successResponse)).toBe(false);
  });

  it("should reject invalid path", () => {
    expect(
      isApiErrorResponse({
        ...errorResponse,
        path: null,
      }),
    ).toBe(false);
  });

  it("should reject invalid errors array", () => {
    expect(
      isApiErrorResponse({
        ...errorResponse,
        errors: null,
      }),
    ).toBe(false);
  });

  it("should reject malformed validation error", () => {
    expect(
      isApiErrorResponse({
        ...errorResponse,
        errors: [
          {
            field: "email",
          },
        ],
      }),
    ).toBe(false);
  });

  it("should reject non-object values", () => {
    expect(isApiErrorResponse(null)).toBe(false);
    expect(isApiErrorResponse([])).toBe(false);
    expect(isApiErrorResponse(400)).toBe(false);
  });
});

describe("validation error guard", () => {
  it("should accept valid validation error", () => {
    expect(
      isValidationError({
        field: "email",
        message: "Invalid email",
      }),
    ).toBe(true);
  });

  it("should reject invalid field", () => {
    expect(
      isValidationError({
        field: 123,
        message: "Invalid field",
      }),
    ).toBe(false);
  });

  it("should reject invalid message", () => {
    expect(
      isValidationError({
        field: "email",
        message: null,
      }),
    ).toBe(false);
  });

  it("should reject null validation error", () => {
    expect(isValidationError(null)).toBe(false);
  });
});
