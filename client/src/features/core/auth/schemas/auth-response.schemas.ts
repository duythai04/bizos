import { z } from "zod";

import { ApiError } from "@/lib/http/api-error";

import { parseCsrfToken } from "@/lib/http/csrf";

const publicIdSchema = z.uuid();

const timestampSchema = z.iso.datetime({
  offset: true,
});

const nullableTimestampSchema = timestampSchema.nullable();

export const userStatusSchema = z.enum([
  "PENDING_VERIFICATION",
  "ACTIVE",
  "SUSPENDED",
  "DISABLED",
]);

export const sessionStatusSchema = z.enum(["ACTIVE", "REVOKED", "EXPIRED"]);

export const loginUserSchema = z.object({
  publicId: publicIdSchema,
  fullName: z.string().min(1),
  email: z.email(),
  avatarUrl: z.string().nullable(),
  status: userStatusSchema,
  emailVerified: z.boolean(),
});

export const currentUserSchema = loginUserSchema.extend({
  phoneNumber: z.string().nullable(),
  createdAt: timestampSchema,
  lastLoginAt: nullableTimestampSchema,
});

export const loginSessionSchema = z.object({
  publicId: publicIdSchema,
  expiresAt: timestampSchema,
});

export const userSessionSchema = z.object({
  publicId: publicIdSchema,
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  status: sessionStatusSchema,
  current: z.boolean(),
  createdAt: timestampSchema,
  lastActivityAt: timestampSchema,
  expiresAt: timestampSchema,
});

export const accessTokenResponseSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.literal("Bearer"),
  expiresIn: z.number().int().positive(),
});

export const registerResponseSchema = z.object({
  publicId: publicIdSchema,
  fullName: z.string().min(1),
  email: z.email(),
  status: z.string().min(1),
  emailVerified: z.boolean(),
  createdAt: timestampSchema,
});

export const loginResponseSchema = accessTokenResponseSchema.extend({
  user: loginUserSchema,
  session: loginSessionSchema,
});

export const refreshTokenResponseSchema = accessTokenResponseSchema.extend({
  expiresAt: timestampSchema,
});

export const verifyEmailResponseSchema = z.object({
  emailVerified: z.boolean(),
  status: userStatusSchema,
});

export const resendVerificationResponseSchema = z.object({
  accepted: z.boolean(),
});

export const forgotPasswordResponseSchema = z.object({
  accepted: z.boolean(),
});

export const resetPasswordResponseSchema = z.object({
  passwordReset: z.boolean(),
});

export const logoutResponseSchema = z.object({
  loggedOut: z.boolean(),
});

export const logoutAllResponseSchema = z.object({
  revokedSessions: z.number().int().nonnegative(),
});

export const sessionsResponseSchema = z.array(userSessionSchema);

export const sessionRevocationResponseSchema = z.object({
  publicId: publicIdSchema,
  revoked: z.boolean(),
  current: z.boolean(),
});

export function parseAuthResponse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);

  if (!result.success) {
    throw new ApiError({
      kind: "invalid-response",
      code: "INVALID_AUTH_RESPONSE",
      message: "Invalid authentication response",
    });
  }

  return result.data;
}

export const parseCsrfResponse = parseCsrfToken;
