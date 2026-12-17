import { z } from "zod";

import {
  emailSchema,
  fullNameSchema,
  newPasswordSchema,
  confirmPasswordSchema,
} from "./auth-field.schemas";

import { AUTH_VALIDATION_MESSAGES as messages } from "../constants/auth-validation.messages";

const passwordPairSchema = z.object({
  password: newPasswordSchema,
  confirmPassword: confirmPasswordSchema,
});

export const registerSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    password: newPasswordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: messages.confirmPassword.mismatch,
    when(payload) {
      return passwordPairSchema.safeParse(payload.value).success;
    },
  });

export type RegisterFormInput = z.input<typeof registerSchema>;

export type RegisterFormValues = z.output<typeof registerSchema>;
