export const AUTH_ENDPOINTS = {
  csrf: "/auth/csrf",

  register: "/auth/register",

  verifyEmail: "/auth/verify-email",

  resendVerification: "/auth/resend-verification",

  login: "/auth/login",

  refresh: "/auth/refresh",

  forgotPassword: "/auth/forgot-password",

  resetPassword: "/auth/reset-password",

  logout: "/auth/logout",

  logoutAll: "/auth/logout-all",

  sessions: "/auth/sessions",

  revokeSession: (publicId: string) =>
    `/auth/sessions/${encodeURIComponent(publicId)}`,

  currentUser: "/users/me",
} as const;
