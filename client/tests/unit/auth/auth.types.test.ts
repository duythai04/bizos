import { describe, expectTypeOf, it } from "vitest";

import type {
  UserStatus,
  LoginUser,
  CurrentUser,
  SessionStatus,
  LoginSession,
  UserSession,
  SessionsResponse,
  SessionRevocationResponse,
  AuthTokenType,
  RegisterRequest,
  LoginRequest,
  VerifyEmailRequest,
  ResendVerificationRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  CsrfResponse,
  RegisterResponse,
  AccessTokenResponse,
  LoginResponse,
  RefreshTokenResponse,
  VerifyEmailResponse,
  ResendVerificationResponse,
  ForgotPasswordResponse,
  ResetPasswordResponse,
  LogoutResponse,
  LogoutAllResponse,
} from "../../../src/features/core/auth/types";

describe("user types", () => {
  it("should define supported user statuses", () => {
    expectTypeOf<UserStatus>().toEqualTypeOf<
      "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED" | "DISABLED"
    >();
  });

  it("should match login user contract", () => {
    expectTypeOf<LoginUser>().toEqualTypeOf<{
      publicId: string;
      fullName: string;
      email: string;
      avatarUrl: string | null;
      status: UserStatus;
      emailVerified: boolean;
    }>();
  });

  it("should extend login user with profile fields", () => {
    expectTypeOf<CurrentUser>().toExtend<LoginUser>();

    expectTypeOf<CurrentUser["phoneNumber"]>().toEqualTypeOf<string | null>();

    expectTypeOf<CurrentUser["createdAt"]>().toEqualTypeOf<string>();

    expectTypeOf<CurrentUser["lastLoginAt"]>().toEqualTypeOf<string | null>();
  });

  it("should not expose credentials in user types", () => {
    expectTypeOf<
      "password" extends keyof LoginUser ? true : false
    >().toEqualTypeOf<false>();

    expectTypeOf<
      "passwordHash" extends keyof CurrentUser ? true : false
    >().toEqualTypeOf<false>();
  });
});

describe("session types", () => {
  it("should define supported session statuses", () => {
    expectTypeOf<SessionStatus>().toEqualTypeOf<
      "ACTIVE" | "REVOKED" | "EXPIRED"
    >();
  });

  it("should match login session contract", () => {
    expectTypeOf<LoginSession>().toEqualTypeOf<{
      publicId: string;
      expiresAt: string;
    }>();
  });

  it("should match user session contract", () => {
    expectTypeOf<UserSession>().toEqualTypeOf<{
      publicId: string;
      ipAddress: string | null;
      userAgent: string | null;
      status: SessionStatus;
      current: boolean;
      createdAt: string;
      lastActivityAt: string;
      expiresAt: string;
    }>();
  });

  it("should define session list as an array", () => {
    expectTypeOf<SessionsResponse>().toEqualTypeOf<UserSession[]>();
  });

  it("should match session revocation contract", () => {
    expectTypeOf<SessionRevocationResponse>().toEqualTypeOf<{
      publicId: string;
      revoked: boolean;
      current: boolean;
    }>();
  });
});

describe("authentication request types", () => {
  it("should match registration request", () => {
    expectTypeOf<RegisterRequest>().toEqualTypeOf<{
      fullName: string;
      email: string;
      password: string;
      confirmPassword: string;
    }>();
  });

  it("should match login request", () => {
    expectTypeOf<LoginRequest>().toEqualTypeOf<{
      email: string;
      password: string;
    }>();
  });

  it("should match email verification request", () => {
    expectTypeOf<VerifyEmailRequest>().toEqualTypeOf<{
      token: string;
    }>();
  });

  it("should match resend verification request", () => {
    expectTypeOf<ResendVerificationRequest>().toEqualTypeOf<{
      email: string;
    }>();
  });

  it("should match forgot password request", () => {
    expectTypeOf<ForgotPasswordRequest>().toEqualTypeOf<{
      email: string;
    }>();
  });

  it("should match reset password request", () => {
    expectTypeOf<ResetPasswordRequest>().toEqualTypeOf<{
      token: string;
      password: string;
      confirmPassword: string;
    }>();
  });
});

describe("authentication response types", () => {
  it("should match csrf response", () => {
    expectTypeOf<CsrfResponse>().toEqualTypeOf<{
      headerName: string;
      token: string;
    }>();
  });

  it("should match registration response", () => {
    expectTypeOf<RegisterResponse>().toEqualTypeOf<{
      publicId: string;
      fullName: string;
      email: string;
      status: string;
      emailVerified: boolean;
      createdAt: string;
    }>();
  });

  it("should use bearer token type", () => {
    expectTypeOf<AuthTokenType>().toEqualTypeOf<"Bearer">();
  });

  it("should match access token contract", () => {
    expectTypeOf<AccessTokenResponse>().toEqualTypeOf<{
      accessToken: string;
      tokenType: "Bearer";
      expiresIn: number;
    }>();
  });

  it("should match login response", () => {
    expectTypeOf<LoginResponse>().toEqualTypeOf<{
      accessToken: string;
      tokenType: "Bearer";
      expiresIn: number;
      user: LoginUser;
      session: LoginSession;
    }>();
  });

  it("should match refresh token response", () => {
    expectTypeOf<RefreshTokenResponse>().toEqualTypeOf<{
      accessToken: string;
      tokenType: "Bearer";
      expiresIn: number;
      expiresAt: string;
    }>();
  });

  it("should not expose refresh token in response body", () => {
    expectTypeOf<
      "refreshToken" extends keyof LoginResponse ? true : false
    >().toEqualTypeOf<false>();

    expectTypeOf<
      "refreshToken" extends keyof RefreshTokenResponse ? true : false
    >().toEqualTypeOf<false>();
  });

  it("should match email verification response", () => {
    expectTypeOf<VerifyEmailResponse>().toEqualTypeOf<{
      emailVerified: boolean;
      status: UserStatus;
    }>();
  });

  it("should match resend verification response", () => {
    expectTypeOf<ResendVerificationResponse>().toEqualTypeOf<{
      accepted: boolean;
    }>();
  });

  it("should match forgot password response", () => {
    expectTypeOf<ForgotPasswordResponse>().toEqualTypeOf<{
      accepted: boolean;
    }>();
  });

  it("should match reset password response", () => {
    expectTypeOf<ResetPasswordResponse>().toEqualTypeOf<{
      passwordReset: boolean;
    }>();
  });

  it("should match logout response", () => {
    expectTypeOf<LogoutResponse>().toEqualTypeOf<{
      loggedOut: boolean;
    }>();
  });

  it("should match logout all response", () => {
    expectTypeOf<LogoutAllResponse>().toEqualTypeOf<{
      revokedSessions: number;
    }>();
  });
});
