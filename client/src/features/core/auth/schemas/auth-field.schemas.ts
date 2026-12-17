import { z } from "zod";

import {
  AUTH_ACTION_TOKEN_POLICY,
  AUTH_USER_POLICY,
} from "../constants/auth.constants";

import { AUTH_VALIDATION_MESSAGES as messages } from "../constants/auth-validation.messages";

import {
  getUnicodeCodePointLength,
  normalizeEmail,
  normalizeFullName,
  isBlank,
  isPasswordWithinByteLimit,
  hasMinimumPasswordLength,
} from "../utils/auth-validation.utils";

export const emailSchema = z
  .string({
    error: messages.email.required,
  })
  .transform(normalizeEmail)
  .pipe(
    z
      .string()
      .min(1, {
        error: messages.email.required,
        abort: true,
      })
      .max(AUTH_USER_POLICY.emailMaxLength, {
        error: messages.email.maxLength,
        abort: true,
      })
      .pipe(
        z.email({
          error: messages.email.invalid,
        }),
      ),
  );

export const fullNameSchema = z
  .string({
    error: messages.fullName.required,
  })
  .transform(normalizeFullName)
  .refine((value) => !isBlank(value), {
    error: messages.fullName.required,
    abort: true,
  })
  .refine(
    (value) =>
      getUnicodeCodePointLength(value) >= AUTH_USER_POLICY.fullNameMinLength,
    {
      error: messages.fullName.minLength,
      abort: true,
    },
  )
  .refine((value) => value.length <= AUTH_USER_POLICY.fullNameMaxLength, {
    error: messages.fullName.maxLength,
  });

export const newPasswordSchema = z
  .string({
    error: messages.password.required,
  })
  .refine((value) => !isBlank(value), {
    error: messages.password.required,
    abort: true,
  })
  .refine(hasMinimumPasswordLength, {
    error: messages.password.minLength,
    abort: true,
  })
  .refine(isPasswordWithinByteLimit, {
    error: messages.password.maxBytes,
  });

export const loginPasswordSchema = z
  .string({
    error: messages.password.required,
  })
  .refine((value) => !isBlank(value), {
    error: messages.password.required,
    abort: true,
  })
  .refine(isPasswordWithinByteLimit, {
    error: messages.password.maxBytes,
  });

export const confirmPasswordSchema = z
  .string({
    error: messages.confirmPassword.required,
  })
  .refine((value) => !isBlank(value), {
    error: messages.confirmPassword.required,
    abort: true,
  })
  .refine(isPasswordWithinByteLimit, {
    error: messages.confirmPassword.maxBytes,
  });

export const actionTokenSchema = z
  .string({
    error: messages.token.required,
  })
  .min(1, {
    error: messages.token.required,
    abort: true,
  })
  .length(AUTH_ACTION_TOKEN_POLICY.length, {
    error: messages.token.invalid,
    abort: true,
  })
  .regex(AUTH_ACTION_TOKEN_POLICY.pattern, {
    error: messages.token.invalid,
  });
