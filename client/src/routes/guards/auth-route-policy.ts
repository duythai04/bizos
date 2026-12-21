import type {
  AuthStatus,
} from "@/features/core/auth/types/auth-state.types";

export type ProtectedRouteDecision =
  | "allow"
  | "loading"
  | "login"
  | "unavailable";

export type GuestRouteDecision =
  | "allow"
  | "loading"
  | "redirect";

export function resolveProtectedRoute(
  status: AuthStatus,
): ProtectedRouteDecision {
  switch (status) {
    case "authenticated":
    case "refreshing":
    case "logging-out":
      return "allow";

    case "idle":
    case "bootstrapping":
      return "loading";

    case "unavailable":
      return "unavailable";

    case "anonymous":
      return "login";
  }
}

export function resolveGuestRoute(
  status: AuthStatus,
): GuestRouteDecision {
  switch (status) {
    case "authenticated":
    case "refreshing":
    case "logging-out":
      return "redirect";

    case "idle":
    case "bootstrapping":
      return "loading";

    case "anonymous":
    case "unavailable":
      return "allow";
  }
}