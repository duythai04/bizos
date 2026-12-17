import type { LoginUser, UserStatus } from "./user.types";

import type { LoginSession } from "./session.types";

import type { AUTH_TOKEN_TYPE } from "../constants/auth.constants";

export type AuthTokenType = typeof AUTH_TOKEN_TYPE;

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface CsrfResponse {
  headerName: string;
  token: string;
}

export interface RegisterResponse {
  publicId: string;
  fullName: string;
  email: string;
  status: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface AccessTokenResponse {
  accessToken: string;
  tokenType: AuthTokenType;
  expiresIn: number;
}

export interface LoginResponse extends AccessTokenResponse {
  user: LoginUser;
  session: LoginSession;
}

export interface RefreshTokenResponse extends AccessTokenResponse {
  expiresAt: string;
}

export interface VerifyEmailResponse {
  emailVerified: boolean;
  status: UserStatus;
}

export interface ResendVerificationResponse {
  accepted: boolean;
}

export interface ForgotPasswordResponse {
  accepted: boolean;
}

export interface ResetPasswordResponse {
  passwordReset: boolean;
}

export interface LogoutResponse {
  loggedOut: boolean;
}

export interface LogoutAllResponse {
  revokedSessions: number;
}
