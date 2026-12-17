import { AUTH_ACTION_TOKEN_POLICY } from "../constants/auth.constants";

import type { VerificationTokenResult } from "../types/verification.types";

export function isValidVerificationToken(token: unknown): token is string {
  return (
    typeof token === "string" &&
    token.length === AUTH_ACTION_TOKEN_POLICY.length &&
    AUTH_ACTION_TOKEN_POLICY.pattern.test(token)
  );
}

export function extractVerificationToken(
  hash: string,
): VerificationTokenResult {
  if (!hash || hash === "#") {
    return {
      valid: false,
      reason: "missing-token",
    };
  }

  if (!hash.startsWith("#")) {
    return {
      valid: false,
      reason: "malformed-token",
    };
  }

  const fragment = hash.slice(1);

  if (!fragment.startsWith("token=")) {
    return {
      valid: false,
      reason: "malformed-token",
    };
  }

  const token = fragment.slice("token=".length);

  if (!token) {
    return {
      valid: false,
      reason: "missing-token",
    };
  }

  if (!isValidVerificationToken(token)) {
    return {
      valid: false,
      reason: "malformed-token",
    };
  }

  return {
    valid: true,
    token,
  };
}
