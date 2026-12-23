import type { AuthState } from "../../auth/types/auth-state.types";

import type { TenantIdentity } from "../types/tenant-state.types";

export function getTenantIdentity(state: AuthState): TenantIdentity | null {
  if (state.status !== "authenticated" && state.status !== "refreshing") {
    return null;
  }

  return {
    userPublicId: state.session.response.user.publicId,

    sessionPublicId: state.session.response.session.publicId,
  };
}

export function isSameTenantIdentity(
  first: TenantIdentity | null,
  second: TenantIdentity | null,
): boolean {
  if (!first || !second) {
    return first === second;
  }

  return (
    first.userPublicId === second.userPublicId &&
    first.sessionPublicId === second.sessionPublicId
  );
}
