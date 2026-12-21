import type { AuthState } from "../../auth/types/auth-state.types";

import type { ProfileIdentity } from "../types/user-profile.types";

export function getProfileIdentity(state: AuthState): ProfileIdentity | null {
  if (state.status !== "authenticated" && state.status !== "refreshing") {
    return null;
  }

  return {
    userPublicId: state.session.response.user.publicId,

    sessionPublicId: state.session.response.session.publicId,
  };
}

export function isSameProfileIdentity(
  first: ProfileIdentity | null,
  second: ProfileIdentity | null,
): boolean {
  return (
    first !== null &&
    second !== null &&
    first.userPublicId === second.userPublicId &&
    first.sessionPublicId === second.sessionPublicId
  );
}
