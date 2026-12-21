import { z } from "zod";

import { ApiError } from "@/lib/http/api-error";

import { currentUserSchema } from "../../auth/schemas/auth-response.schemas";

import { PROFILE_VALIDATION_POLICY as policy } from "../constants/profile-validation.constants";

import type { UpdateProfileResponse } from "../types/update-profile.types";

export const updateProfileResponseSchema = currentUserSchema.extend({
  fullName: z
    .string()
    .min(policy.fullName.minLength)
    .max(policy.fullName.maxLength)
    .refine((value) => !/\p{Cc}/u.test(value)),

  phoneNumber: z
    .string()
    .max(policy.phoneNumber.maxLength)
    .regex(policy.phoneNumber.pattern)
    .nullable(),

  status: z.literal("ACTIVE"),

  emailVerified: z.literal(true),
});

export function parseUpdateProfileResponse(
  value: unknown,
): UpdateProfileResponse {
  const result = updateProfileResponseSchema.safeParse(value);

  if (!result.success) {
    throw new ApiError({
      kind: "invalid-response",

      code: "INVALID_PROFILE_RESPONSE",

      message: "Invalid profile update response",
    });
  }

  return Object.freeze(result.data);
}
