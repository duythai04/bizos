import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuthStatus } from "@/features/core/auth/hooks/useAuthState";

import { resolveGuestRoute } from "./auth-route-policy";

import { readLoginRedirectState } from "./auth-redirect";

import { AuthRouteLoading } from "./AuthRouteFeedback";

export function GuestRoute() {
  const status = useAuthStatus();

  const location = useLocation();

  const decision = resolveGuestRoute(status);

  if (decision === "loading") {
    return <AuthRouteLoading />;
  }

  if (decision === "redirect") {
    return <Navigate to={readLoginRedirectState(location.state)} replace />;
  }

  return <Outlet />;
}
