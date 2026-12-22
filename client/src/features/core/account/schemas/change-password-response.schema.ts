import { z } from "zod";

import { ApiError } from "@/lib/http/api-error";

import type { ChangePasswordResponse } from "../types/change-password.types";

export const changePasswordResponseSchema = z.object({
  passwordChanged: z.literal(true),

  revokedSessions: z.number().int().min(1),

  reauthenticationRequired: z.literal(true),
});

export function parseChangePasswordResponse(
  value: unknown,
): ChangePasswordResponse {
  const result = changePasswordResponseSchema.safeParse(value);

  if (!result.success) {
    throw new ApiError({
      kind: "invalid-response",

      code: "INVALID_CHANGE_PASSWORD_RESPONSE",

      message: "Invalid change password response",
    });
  }

  return Object.freeze(result.data);
}
