import {
  CSRF_PROTECTED_METHODS,
  CSRF_INVALIDATION_ENDPOINTS,
  CSRF_ERROR_CODE,
} from "./csrf.constants";

import { isApiError } from "../api-error";

export function requiresCsrfToken(method: string): boolean {
  const normalized = method.toUpperCase();

  return CSRF_PROTECTED_METHODS.some(
    (protectedMethod) => protectedMethod === normalized,
  );
}

export function shouldInvalidateCsrfToken(endpoint: string): boolean {
  const normalized = endpoint.replace(/\/+$/, "");

  return CSRF_INVALIDATION_ENDPOINTS.some((value) => value === normalized);
}

export function isInvalidCsrfError(error: unknown): boolean {
  return (
    isApiError(error) && error.status === 403 && error.code === CSRF_ERROR_CODE
  );
}
