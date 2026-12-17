import type {
  ApiResponse,
  ApiErrorResponse,
  ValidationError,
} from "@/types/api";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOwn(value: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

export function isValidationError(value: unknown): value is ValidationError {
  return (
    isRecord(value) &&
    typeof value.field === "string" &&
    typeof value.message === "string"
  );
}

export function isApiResponse(value: unknown): value is ApiResponse<unknown> {
  return (
    isRecord(value) &&
    value.success === true &&
    typeof value.code === "string" &&
    typeof value.message === "string" &&
    typeof value.timestamp === "string" &&
    hasOwn(value, "data")
  );
}

export function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return (
    isRecord(value) &&
    value.success === false &&
    typeof value.code === "string" &&
    typeof value.message === "string" &&
    typeof value.path === "string" &&
    typeof value.timestamp === "string" &&
    Array.isArray(value.errors) &&
    value.errors.every(isValidationError)
  );
}
