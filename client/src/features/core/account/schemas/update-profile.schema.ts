import { z } from "zod";

import {
  PROFILE_VALIDATION_POLICY as policy,
  PROFILE_VALIDATION_MESSAGES as messages,
} from "../constants/profile-validation.constants";

export const profileFullNameSchema = z
  .string({
    error: messages.fullName.required,
  })
  .trim()
  .min(1, {
    error: messages.fullName.required,
    abort: true,
  })
  .min(policy.fullName.minLength, {
    error: messages.fullName.minLength,
  })
  .max(policy.fullName.maxLength, {
    error: messages.fullName.maxLength,
  })
  .refine((value) => !/\p{Cc}/u.test(value), {
    error: messages.fullName.invalid,
  });

const normalizedPhoneNumberSchema = z
  .string()
  .max(policy.phoneNumber.maxLength, {
    error: messages.phoneNumber.maxLength,
  })
  .regex(policy.phoneNumber.pattern, {
    error: messages.phoneNumber.invalid,
  })
  .nullable();

function normalizePhoneNumber(value: string | null): string | null {
  return value?.trim() || null;
}

export const profilePhoneNumberSchema = z
  .string({
    error: messages.phoneNumber.invalid,
  })
  .nullable()
  .transform(normalizePhoneNumber)
  .pipe(normalizedPhoneNumberSchema);

export const profileFormPhoneNumberSchema = z
  .string({
    error: messages.phoneNumber.invalid,
  })
  .transform(normalizePhoneNumber)
  .pipe(normalizedPhoneNumberSchema);

export const updateProfileRequestSchema = z.object({
  fullName: profileFullNameSchema,

  phoneNumber: profilePhoneNumberSchema,
});

export const updateProfileSchema = z.object({
  fullName: profileFullNameSchema,

  phoneNumber: profileFormPhoneNumberSchema,
});

export type UpdateProfileFormInput = z.input<typeof updateProfileSchema>;

export type UpdateProfileFormValues = z.output<typeof updateProfileSchema>;
