import { z } from "zod";

import {
  actionTokenSchema,
  newPasswordSchema,
  confirmPasswordSchema,
} from "./auth-field.schemas";

import { AUTH_VALIDATION_MESSAGES as messages } from "../constants/auth-validation.messages";

const tokenSchema = z.object({
  token: actionTokenSchema,
});

const passwordPairSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: messages.confirmPassword.mismatch,
  });

export const resetPasswordSchema = z.intersection(
  tokenSchema,
  passwordPairSchema,
);

export type ResetPasswordFormInput = z.input<typeof resetPasswordSchema>;

export type ResetPasswordFormValues = z.output<typeof resetPasswordSchema>;
