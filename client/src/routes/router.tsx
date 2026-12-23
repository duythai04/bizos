import { lazy, Suspense } from "react";

import { createBrowserRouter, Navigate } from "react-router-dom";

import type { RouteObject } from "react-router-dom";

import { RootLayout } from "@/layouts/RootLayout";
import { PublicLayout } from "@/layouts/PublicLayout";

import { HomePage } from "@/features/platform/home";
import { LoginPage } from "@/features/core/auth/pages/LoginPage";

import { AccountLayout } from "@/features/core/account/layouts/AccountLayout";

import { ForbiddenPage, NotFoundPage } from "@/features/platform/error";

import { DashboardPage } from "@/features/coffee/dashboard";
import { CoffeeProductPage } from "@/features/platform/products";
import { PricingPage } from "@/features/platform/pricing";

import { ProtectedRoute } from "./guards/ProtectedRoute";
import { GuestRoute } from "./guards/GuestRoute";
import { TenantRouteGuard } from "@/features/core/tenant/guards/TenantRouteGuard";

import { TenantLayout } from "@/features/core/tenant/layouts/TenantLayout";

import { TenantOverviewPage } from "@/features/core/tenant/pages/TenantOverviewPage";
import { paths } from "./paths";
import { TenantMembersPage } from "@/features/core/tenant/pages/TenantMembersPage";

import { TenantInvitationsPage } from "@/features/core/tenant/pages/TenantInvitationsPage";
const LazyRegisterPage = lazy(() =>
  import("@/features/core/auth/pages/RegisterPage").then((module) => ({
    default: module.RegisterPage,
  })),
);

const LazyVerifyEmailPage = lazy(() =>
  import("@/features/core/auth/pages/VerifyEmailPage").then((module) => ({
    default: module.VerifyEmailPage,
  })),
);

const LazyResendVerificationPage = lazy(() =>
  import("@/features/core/auth/pages/ResendVerificationPage").then(
    (module) => ({
      default: module.ResendVerificationPage,
    }),
  ),
);

const LazyForgotPasswordPage = lazy(() =>
  import("@/features/core/auth/pages/ForgotPasswordPage").then((module) => ({
    default: module.ForgotPasswordPage,
  })),
);

const LazyResetPasswordPage = lazy(() =>
  import("@/features/core/auth/pages/ResetPasswordPage").then((module) => ({
    default: module.ResetPasswordPage,
  })),
);

const LazyAccountProfilePage = lazy(() =>
  import("@/features/core/account/pages/AccountProfilePage").then((module) => ({
    default: module.AccountProfilePage,
  })),
);

const LazyAccountSecurityPage = lazy(() =>
  import("@/features/core/account/pages/AccountSecurityPage").then(
    (module) => ({
      default: module.AccountSecurityPage,
    }),
  ),
);

const LazySessionManagementPage = lazy(() =>
  import("@/features/core/auth/sessions/pages/SessionManagementPage").then(
    (module) => ({
      default: module.SessionManagementPage,
    }),
  ),
);

const LazyTenantSelectionPage = lazy(() =>
  import("@/features/core/tenant/pages/TenantSelectionPage").then((module) => ({
    default: module.TenantSelectionPage,
  })),
);

function AuthPageLoading() {
  return (
    <div
      role="status"
      className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground"
    >
      Đang tải trang...
    </div>
  );
}

function AccountPageLoading() {
  return (
    <div
      role="status"
      className="flex min-h-64 items-center justify-center text-sm text-muted-foreground"
    >
      Đang tải thông tin tài khoản...
    </div>
  );
}

export const routes: RouteObject[] = [
  {
    path: paths.home,

    element: <RootLayout />,

    children: [
      {
        element: <PublicLayout />,

        children: [
          {
            index: true,
            element: <HomePage />,
          },
          {
            path: paths.products.root,
            element: <Navigate to={paths.products.coffee} replace />,
          },
          {
            path: paths.products.coffee,
            element: <CoffeeProductPage />,
          },
          {
            path: paths.pricing,
            element: <PricingPage />,
          },
        ],
      },

      {
        path: paths.auth.root,

        children: [
          {
            index: true,
            element: <Navigate to={paths.auth.login} replace />,
          },

          {
            element: <GuestRoute />,

            children: [
              {
                path: "login",
                element: <LoginPage />,
              },
              {
                path: "register",
                element: (
                  <Suspense fallback={<AuthPageLoading />}>
                    <LazyRegisterPage />
                  </Suspense>
                ),
              },
            ],
          },

          {
            path: "verify-email",
            element: (
              <Suspense fallback={<AuthPageLoading />}>
                <LazyVerifyEmailPage />
              </Suspense>
            ),
          },
          {
            path: "resend-verification",
            element: (
              <Suspense fallback={<AuthPageLoading />}>
                <LazyResendVerificationPage />
              </Suspense>
            ),
          },
          {
            path: "forgot-password",
            element: (
              <Suspense fallback={<AuthPageLoading />}>
                <LazyForgotPasswordPage />
              </Suspense>
            ),
          },
          {
            path: "reset-password",
            element: (
              <Suspense fallback={<AuthPageLoading />}>
                <LazyResetPasswordPage />
              </Suspense>
            ),
          },
        ],
      },

      {
        path: paths.account.root,

        element: <ProtectedRoute />,

        children: [
          {
            index: true,

            element: <Navigate to={paths.account.profile} replace />,
          },

          {
            element: <AccountLayout />,

            children: [
              {
                path: "profile",
                element: (
                  <Suspense fallback={<AccountPageLoading />}>
                    <LazyAccountProfilePage />
                  </Suspense>
                ),
              },

              {
                path: "security",
                element: (
                  <Suspense fallback={<AccountPageLoading />}>
                    <LazyAccountSecurityPage />
                  </Suspense>
                ),
              },

              {
                path: "sessions",
                element: (
                  <Suspense fallback={<AccountPageLoading />}>
                    <LazySessionManagementPage embedded />
                  </Suspense>
                ),
              },
            ],
          },
        ],
      },

      {
        path: paths.coffee.root,

        element: <ProtectedRoute />,

        children: [
          {
            index: true,
            element: <Navigate to={paths.coffee.dashboard} replace />,
          },
          {
            path: "dashboard",
            element: <DashboardPage />,
          },
        ],
      },

      {
        path: paths.error.forbidden,
        element: <ForbiddenPage />,
      },

      {
        path: paths.error.notFound,
        element: <NotFoundPage />,
      },

      {
        path: "*",
        element: <NotFoundPage />,
      },

      {
        path: paths.tenant.root,

        element: <ProtectedRoute />,

        children: [
          {
            index: true,

            element: (
              <Suspense fallback={<AuthPageLoading />}>
                <LazyTenantSelectionPage />
              </Suspense>
            ),
          },
        ],
      },

      {
        path: "members",

        element: <TenantMembersPage />,
      },

      {
        path: paths.tenant.root,

        element: <ProtectedRoute />,

        children: [
          {
            index: true,

            element: (
              <Suspense fallback={<AuthPageLoading />}>
                <LazyTenantSelectionPage />
              </Suspense>
            ),
          },

          {
            path: ":tenantId",

            element: <TenantRouteGuard />,

            children: [
              {
                element: <TenantLayout />,

                children: [
                  {
                    index: true,

                    element: <Navigate to="overview" replace />,
                  },

                  {
                    path: "overview",

                    element: <TenantOverviewPage />,
                  },
                ],
              },
            ],
          },
        ],
      },

      {
        path: paths.tenant.invitations,

        element: <ProtectedRoute />,

        children: [
          {
            index: true,

            element: <TenantInvitationsPage />,
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
