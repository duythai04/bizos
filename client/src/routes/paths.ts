export const paths = {
  home: "/",

  auth: {
    root: "/auth",
    login: "/auth/login",
    register: "/auth/register",
    forgotPassword: "/auth/forgot-password",
  },

  coffee: {
    root: "/coffee",
    dashboard: "/coffee/dashboard",
  },

  admin: {
    root: "/admin",
  },

  error: {
    forbidden: "/403",
    notFound: "/404",
  },
} as const;
