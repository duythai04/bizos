import { createBrowserRouter, Navigate } from "react-router-dom";

import { RootLayout } from "@/layouts/RootLayout";

import { HomePage } from "@/features/platform/home";

import { LoginPage, RegisterPage } from "@/features/core/auth";

import { ForbiddenPage, NotFoundPage } from "@/features/platform/error";

import { DashboardPage } from "@/features/coffee/dashboard";

import { PublicLayout } from "@/layouts/PublicLayout";

import { paths } from "./paths";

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
            element: <RegisterPage />,
          },
        ],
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
