import { describe, expectTypeOf, it } from "vitest";

import type {
  ApiResponse,
  ApiResult,
  EmptyApiResponse,
  ApiErrorResponse,
  ValidationError,
  PageResponse,
  PageRequest,
} from "../../../src/types/api";

describe("shared api types", () => {
  it("should match success response contract", () => {
    expectTypeOf<ApiResponse<string>>().toEqualTypeOf<{
      success: true;
      code: string;
      message: string;
      data: string;
      timestamp: string;
    }>();
  });

  it("should preserve generic response data", () => {
    expectTypeOf<ApiResponse<number[]>["data"]>().toEqualTypeOf<number[]>();
  });

  it("should match validation error contract", () => {
    expectTypeOf<ValidationError>().toEqualTypeOf<{
      field: string;
      message: string;
    }>();
  });

  it("should match error response contract", () => {
    expectTypeOf<ApiErrorResponse>().toEqualTypeOf<{
      success: false;
      code: string;
      message: string;
      path: string;
      errors: ValidationError[];
      timestamp: string;
    }>();
  });

  it("should define discriminated api result", () => {
    expectTypeOf<ApiResult<string>>().toEqualTypeOf<
      ApiResponse<string> | ApiErrorResponse
    >();
  });

  it("should support empty response data", () => {
    expectTypeOf<EmptyApiResponse["data"]>().toEqualTypeOf<null>();
  });

  it("should match pagination response contract", () => {
    expectTypeOf<PageResponse<string>>().toEqualTypeOf<{
      content: string[];
      page: number;
      size: number;
      totalElements: number;
      totalPages: number;
      first: boolean;
      last: boolean;
      hasNext: boolean;
      hasPrevious: boolean;
    }>();
  });

  it("should define pagination request parameters", () => {
    expectTypeOf<PageRequest>().toEqualTypeOf<{
      page?: number;
      size?: number;
      sort?: string | string[];
    }>();
  });
});
