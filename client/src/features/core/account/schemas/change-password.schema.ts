import { z } from "zod";

import {
  loginPasswordSchema,
  newPasswordSchema,
  confirmPasswordSchema,
} from "../../auth/schemas/auth-field.schemas";

import { CHANGE_PASSWORD_VALIDATION_MESSAGES as messages } from "../constants/password-validation.constants";

export const changePasswordRequestSchema = z
  .object({
    currentPassword: loginPasswordSchema,

    newPassword: newPasswordSchema,

    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],

    error: messages.mismatch,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    path: ["newPassword"],

    error: messages.unchanged,
  });

export const changePasswordSchema = changePasswordRequestSchema;

export type ChangePasswordFormInput = z.input<typeof changePasswordSchema>;

export type ChangePasswordFormValues = z.output<typeof changePasswordSchema>;
