import type { AuthLoginResponse } from "../../../../src/features/core/auth/types/auth-state.types";

import type { UserProfile } from "../../../../src/features/core/account/types/user-profile.types";

export const profileFixture: UserProfile = {
  publicId: "550e8400-e29b-41d4-a716-446655440000",

  fullName: "BizOS Test Owner",

  email: "login.test@bizos.local",

  phoneNumber: null,

  avatarUrl: null,

  status: "ACTIVE",

  emailVerified: true,

  createdAt: "2026-12-01T08:00:00Z",

  lastLoginAt: "2026-12-21T08:00:00Z",
};

export const loginFixture: AuthLoginResponse = {
  accessToken: "header.payload.signature",

  tokenType: "Bearer",

  expiresIn: 900,

  user: {
    publicId: profileFixture.publicId,

    fullName: profileFixture.fullName,

    email: profileFixture.email,

    avatarUrl: profileFixture.avatarUrl,

    status: profileFixture.status,

    emailVerified: profileFixture.emailVerified,
  },

  session: {
    publicId: "660e8400-e29b-41d4-a716-446655440000",

    expiresAt: "2027-01-20T08:00:00Z",
  },
};

export function deferred<T>() {
  let resolve!: (value: T) => void;

  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;

    reject = rej;
  });

  return {
    promise,
    resolve,
    reject,
  };
}
