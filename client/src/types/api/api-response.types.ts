import type { ApiErrorResponse } from "./api-error.types";

export interface ApiResponse<T> {
  success: true;
  code: string;
  message: string;
  data: T;
  timestamp: string;
}

export type ApiResult<T> = ApiResponse<T> | ApiErrorResponse;

export type EmptyApiResponse = ApiResponse<null>;
