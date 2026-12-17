import { z } from "zod";

import { CSRF_HEADER_NAME } from "./csrf.constants";

import { ApiError } from "../api-error";

import type { CsrfToken } from "./csrf.types";

export const csrfResponseSchema = z.object({
  headerName: z.literal(CSRF_HEADER_NAME),

  token: z
    .string()
    .min(1)
    .max(512)
    .regex(/^[A-Za-z0-9_-]+$/),
});

export function parseCsrfToken(value: unknown): CsrfToken {
  const result = csrfResponseSchema.safeParse(value);

  if (!result.success) {
    throw new ApiError({
      kind: "invalid-response",
      code: "INVALID_CSRF_RESPONSE",
      message: "Invalid CSRF token response",
    });
  }

  return Object.freeze(result.data);
}
