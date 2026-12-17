export const CSRF_ENDPOINT = "/auth/csrf";

export const CSRF_HEADER_NAME = "X-XSRF-TOKEN";

export const CSRF_COOKIE_NAME = "XSRF-TOKEN";

export const CSRF_ERROR_CODE = "INVALID_CSRF_TOKEN";

export const CSRF_PROTECTED_METHODS = [
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
] as const;

export const CSRF_INVALIDATION_ENDPOINTS = [
  "/auth/login",
  "/auth/refresh",
  "/auth/logout",
  "/auth/logout-all",
  "/auth/reset-password",
] as const;
