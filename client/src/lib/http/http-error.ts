import axios from "axios";

import { ApiError, isApiError } from "./api-error";

import { isApiErrorResponse } from "./api-response.guards";

import type { ApiErrorOptions } from "@/types/api";

export function parseRetryAfter(
  value: unknown,
  now = Date.now(),
): number | undefined {
  if (typeof value !== "string" && typeof value !== "number") {
    return undefined;
  }

  const normalized = String(value).trim();

  if (normalized.length === 0) {
    return undefined;
  }

  if (/^\d+$/.test(normalized)) {
    const seconds = Number(normalized);

    return Number.isSafeInteger(seconds) ? seconds : undefined;
  }

  if (
    !/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(
      normalized,
    )
  ) {
    return undefined;
  }

  const timestamp = Date.parse(normalized);

  if (!Number.isFinite(timestamp)) {
    return undefined;
  }

  return Math.max(0, Math.ceil((timestamp - now) / 1000));
}

export function normalizeHttpError(error: unknown): ApiError {
  if (isApiError(error)) {
    return error;
  }

  if (axios.isCancel(error)) {
    return new ApiError({
      kind: "cancelled",
      code: "REQUEST_CANCELLED",
      message: "Request cancelled",
    });
  }

  if (!axios.isAxiosError(error)) {
    return new ApiError({
      kind: "unknown",
      code: "UNKNOWN_ERROR",
      message: "An unexpected error occurred",
    });
  }

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return new ApiError({
      kind: "timeout",
      code: "REQUEST_TIMEOUT",
      message: "Request timed out",
    });
  }

  if (error.response) {
    const status = error.response.status;
    const responseData: unknown = error.response.data;

    const retryAfterSeconds = parseRetryAfter(
      error.response.headers?.["retry-after"],
    );

    const options: ApiErrorOptions = {
      kind: "http",
      status,
      code: `HTTP_${status}`,
      message: "Request failed",
    };

    if (retryAfterSeconds !== undefined) {
      options.retryAfterSeconds = retryAfterSeconds;
    }

    if (isApiErrorResponse(responseData)) {
      options.code = responseData.code;
      options.message = responseData.message;
      options.path = responseData.path;
      options.errors = responseData.errors;
      options.timestamp = responseData.timestamp;
    }

    return new ApiError(options);
  }

  if (error.code === "ERR_NETWORK" || error.request) {
    return new ApiError({
      kind: "network",
      code: "NETWORK_ERROR",
      message: "Unable to connect to the server",
    });
  }

  return new ApiError({
    kind: "unknown",
    code: "REQUEST_FAILED",
    message: "Unable to complete the request",
  });
}
