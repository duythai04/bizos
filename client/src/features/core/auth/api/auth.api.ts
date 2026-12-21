import { z } from "zod";

import { httpClient } from "@/lib/http/http-client";

import type { ApiResponse } from "@/types/api";

import { AUTH_ENDPOINTS } from "./auth.endpoints";

import { ApiError } from "@/lib/http/api-error";

import { withAuthMutationLock } from "../services/auth-mutation-lock";

import type { HttpRecoveryOptions } from "@/lib/http/http-auth-recovery";

import {
  parseAuthResponse,
  parseCsrfResponse,
  registerResponseSchema,
  loginResponseSchema,
  refreshTokenResponseSchema,
  verifyEmailResponseSchema,
  resendVerificationResponseSchema,
  forgotPasswordResponseSchema,
  resetPasswordResponseSchema,
  logoutResponseSchema,
  logoutAllResponseSchema,
  sessionsResponseSchema,
  sessionRevocationResponseSchema,
  currentUserSchema,
} from "../schemas";

import type {
  CsrfResponse,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
  ResendVerificationRequest,
  ResendVerificationResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  LogoutResponse,
  LogoutAllResponse,
  SessionsResponse,
  SessionRevocationResponse,
  CurrentUser,
} from "../types";

type AuthHttpClient = Pick<typeof httpClient, "get" | "post" | "delete">;

interface AuthRequestOptions {
  signal?: AbortSignal;
}

type AuthReadOptions = AuthRequestOptions & HttpRecoveryOptions;

function unwrapResponse<T>(
  response: ApiResponse<unknown>,
  schema: z.ZodType<T>,
): T {
  return parseAuthResponse(schema, response.data);
}

export function createAuthApi(client: AuthHttpClient) {
  async function getCsrf(
    options: AuthRequestOptions = {},
  ): Promise<CsrfResponse> {
    const response = await client.get<unknown>(AUTH_ENDPOINTS.csrf, options);

    return parseCsrfResponse(response.data);
  }

  async function register(
    data: RegisterRequest,
    options: AuthRequestOptions = {},
  ): Promise<RegisterResponse> {
    const response = await client.post<unknown, RegisterRequest>(
      AUTH_ENDPOINTS.register,
      data,
      options,
    );

    return unwrapResponse(response, registerResponseSchema);
  }

  async function verifyEmail(
    data: VerifyEmailRequest,
    options: AuthRequestOptions = {},
  ): Promise<VerifyEmailResponse> {
    const response = await client.post<unknown, VerifyEmailRequest>(
      AUTH_ENDPOINTS.verifyEmail,
      data,
      options,
    );

    return unwrapResponse(response, verifyEmailResponseSchema);
  }

  async function resendVerification(
    data: ResendVerificationRequest,
    options: AuthRequestOptions = {},
  ): Promise<ResendVerificationResponse> {
    const response = await client.post<unknown, ResendVerificationRequest>(
      AUTH_ENDPOINTS.resendVerification,
      data,
      options,
    );

    return unwrapResponse(response, resendVerificationResponseSchema);
  }

  async function login(
    data: LoginRequest,
    options: AuthRequestOptions = {},
  ): Promise<LoginResponse> {
    const response = await client.post<unknown, LoginRequest>(
      AUTH_ENDPOINTS.login,
      data,
      options,
    );

    return unwrapResponse(response, loginResponseSchema);
  }

  async function refresh(
    options: AuthRequestOptions = {},
  ): Promise<RefreshTokenResponse> {
    const response = await client.post<unknown>(
      AUTH_ENDPOINTS.refresh,
      undefined,
      options,
    );

    return unwrapResponse(response, refreshTokenResponseSchema);
  }

  async function forgotPassword(
    data: ForgotPasswordRequest,
    options: AuthRequestOptions = {},
  ): Promise<ForgotPasswordResponse> {
    const response = await client.post<unknown, ForgotPasswordRequest>(
      AUTH_ENDPOINTS.forgotPassword,
      data,
      options,
    );

    return unwrapResponse(response, forgotPasswordResponseSchema);
  }

  async function resetPassword(
    data: ResetPasswordRequest,
    options: AuthRequestOptions = {},
  ): Promise<ResetPasswordResponse> {
    const response = await client.post<unknown, ResetPasswordRequest>(
      AUTH_ENDPOINTS.resetPassword,
      data,
      options,
    );

    return unwrapResponse(response, resetPasswordResponseSchema);
  }

  async function logout(
    accessToken: string,
    options: AuthRequestOptions = {},
  ): Promise<LogoutResponse> {
    const response = await client.post<unknown>(
      AUTH_ENDPOINTS.logout,
      undefined,
      {
        ...options,
        accessToken,
      },
    );

    return unwrapResponse(response, logoutResponseSchema);
  }

  async function logoutAll(
    accessToken: string,
    options: AuthRequestOptions = {},
  ): Promise<LogoutAllResponse> {
    const response = await client.post<unknown>(
      AUTH_ENDPOINTS.logoutAll,
      undefined,
      {
        ...options,
        accessToken,
      },
    );

    return unwrapResponse(response, logoutAllResponseSchema);
  }

  async function getSessions(
    accessToken: string,
    options: AuthReadOptions = {},
  ): Promise<SessionsResponse> {
    const response = await client.get<unknown>(AUTH_ENDPOINTS.sessions, {
      ...options,
      accessToken,
    });

    return unwrapResponse(response, sessionsResponseSchema);
  }

  async function revokeSession(
    publicId: string,
    accessToken: string,
    options: AuthRequestOptions = {},
  ): Promise<SessionRevocationResponse> {
    const parsedId = z.uuid().safeParse(publicId);

    if (!parsedId.success) {
      throw new ApiError({
        kind: "unknown",
        code: "INVALID_SESSION_ID",
        message: "Invalid session public id",
      });
    }

    const response = await client.delete<unknown>(
      AUTH_ENDPOINTS.revokeSession(parsedId.data),
      {
        ...options,
        accessToken,
      },
    );

    return unwrapResponse(response, sessionRevocationResponseSchema);
  }

  async function getCurrentUser(
    accessToken: string,
    options: AuthReadOptions = {},
  ): Promise<CurrentUser> {
    const response = await client.get<unknown>(AUTH_ENDPOINTS.currentUser, {
      ...options,
      accessToken,
    });

    return unwrapResponse(response, currentUserSchema);
  }

  return Object.freeze({
    getCsrf,
    register,
    verifyEmail,
    resendVerification,
    login,
    refresh,
    forgotPassword,
    resetPassword,
    logout,
    logoutAll,
    getSessions,
    revokeSession,
    getCurrentUser,
  });
}

const baseAuthApi = createAuthApi(httpClient);

function runAuthMutation<T>(
  operation: () => Promise<T>,
  options: AuthRequestOptions = {},
): Promise<T> {
  return withAuthMutationLock(() => {
    httpClient.invalidateCsrfToken();

    return operation();
  }, options.signal);
}

export const authApi = Object.freeze({
  ...baseAuthApi,

  register: (data: RegisterRequest, options: AuthRequestOptions = {}) =>
    runAuthMutation(() => baseAuthApi.register(data, options), options),

  verifyEmail: (data: VerifyEmailRequest, options: AuthRequestOptions = {}) =>
    runAuthMutation(() => baseAuthApi.verifyEmail(data, options), options),

  resendVerification: (
    data: ResendVerificationRequest,
    options: AuthRequestOptions = {},
  ) =>
    runAuthMutation(
      () => baseAuthApi.resendVerification(data, options),
      options,
    ),

  login: (data: LoginRequest, options: AuthRequestOptions = {}) =>
    runAuthMutation(() => baseAuthApi.login(data, options), options),

  refresh: (options: AuthRequestOptions = {}) =>
    runAuthMutation(() => baseAuthApi.refresh(options), options),

  forgotPassword: (
    data: ForgotPasswordRequest,
    options: AuthRequestOptions = {},
  ) =>
    runAuthMutation(() => baseAuthApi.forgotPassword(data, options), options),

  resetPassword: (
    data: ResetPasswordRequest,
    options: AuthRequestOptions = {},
  ) => runAuthMutation(() => baseAuthApi.resetPassword(data, options), options),

  logout: (accessToken: string, options: AuthRequestOptions = {}) =>
    runAuthMutation(() => baseAuthApi.logout(accessToken, options), options),

  logoutAll: (accessToken: string, options: AuthRequestOptions = {}) =>
    runAuthMutation(() => baseAuthApi.logoutAll(accessToken, options), options),

  revokeSession: (
    publicId: string,
    accessToken: string,
    options: AuthRequestOptions = {},
  ) =>
    runAuthMutation(
      () => baseAuthApi.revokeSession(publicId, accessToken, options),
      options,
    ),
});
