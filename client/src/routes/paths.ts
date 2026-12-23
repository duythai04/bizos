export const paths = {
  home: "/",

  auth: {
    root: "/auth",
    login: "/auth/login",
    register: "/auth/register",
    verifyEmail: "/auth/verify-email",
    resendVerification: "/auth/resend-verification",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },

  account: {
    root: "/account",
    profile: "/account/profile",
    security: "/account/security",
    sessions: "/account/sessions",
  },

  tenant: {
    root: "/tenants",

    invitations: "/tenant-invitations",

    detail: (tenantId: string) => `/tenants/${encodeURIComponent(tenantId)}`,

    overview: (tenantId: string) =>
      `/tenants/${encodeURIComponent(tenantId)}/overview`,

    members: (tenantId: string) =>
      `/tenants/${encodeURIComponent(tenantId)}/members`,
  },

  coffee: {
    root: "/coffee",
    dashboard: "/coffee/dashboard",
  },

  products: {
    root: "/products",
    coffee: "/products/coffee",
  },

  admin: {
    root: "/admin",
  },

  error: {
    forbidden: "/403",
    notFound: "/404",
  },

  pricing: "/pricing",
} as const;
