import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuthStatus } from "@/features/core/auth/hooks/useAuthState";

import { bootstrapAuth } from "@/features/core/auth/services/auth-bootstrap.service";

import { paths } from "../paths";

import { resolveProtectedRoute } from "./auth-route-policy";

import { createLoginRedirectState } from "./auth-redirect";

import { AuthRouteLoading, AuthRouteUnavailable } from "./AuthRouteFeedback";

export function ProtectedRoute() {
  const status = useAuthStatus();

  const location = useLocation();

  const decision = resolveProtectedRoute(status);

  const loginState = createLoginRedirectState(location.pathname);

  if (decision === "loading") {
    return <AuthRouteLoading />;
  }

  if (decision === "unavailable") {
    return (
      <AuthRouteUnavailable
        loginState={loginState}
        onRetry={() => {
          void bootstrapAuth();
        }}
      />
    );
  }

  if (decision === "login") {
    return <Navigate to={paths.auth.login} state={loginState} replace />;
  }

  return <Outlet />;
}
