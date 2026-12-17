export type VerificationState =
  | "initializing"
  | "ready"
  | "verifying"
  | "success"
  | "invalid"
  | "error";

export type VerificationFailureReason =
  | "missing-token"
  | "malformed-token"
  | "invalid-token"
  | "rate-limited"
  | "csrf"
  | "network"
  | "timeout"
  | "service-unavailable"
  | "unexpected";

export interface VerificationFailure {
  reason: VerificationFailureReason;
  message: string;
  retryable: boolean;
}

export type VerificationTokenResult =
  | {
      valid: true;
      token: string;
    }
  | {
      valid: false;
      reason: "missing-token" | "malformed-token";
    };
