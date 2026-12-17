import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

import { RootLayout } from "@/layouts/RootLayout";
import { PublicLayout } from "@/layouts/PublicLayout";

import { HomePage } from "@/features/platform/home";

import { LoginPage } from "@/features/core/auth";

import { ForbiddenPage, NotFoundPage } from "@/features/platform/error";

import { DashboardPage } from "@/features/coffee/dashboard";
import { CoffeeProductPage } from "@/features/platform/products";
import { PricingPage } from "@/features/platform/pricing";

import { paths } from "./paths";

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
export const router = createBrowserRouter([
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
            path: "login",
            element: <LoginPage />,
          },
          {
            path: "register",
            element: (
              <Suspense
                fallback={
                  <div
                    role="status"
                    className="flex min-h-dvh items-center
            justify-center text-sm
            text-muted-foreground"
                  >
                    Đang tải trang đăng ký...
                  </div>
                }
              >
                <LazyRegisterPage />
              </Suspense>
            ),
          },
        ],
      },

      {
        path: "verify-email",
        element: (
          <Suspense
            fallback={
              <div
                role="status"
                className="flex min-h-dvh items-center
            justify-center text-sm
            text-muted-foreground"
              >
                Đang tải trang xác thực...
              </div>
            }
          >
            <LazyVerifyEmailPage />
          </Suspense>
        ),
      },

      {
        path: paths.coffee.root,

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
    ],
  },
]);
