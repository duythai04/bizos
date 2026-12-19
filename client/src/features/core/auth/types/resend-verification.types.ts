export type ResendVerificationState =
  | "idle"
  | "submitting"
  | "success"
  | "error";

export type ResendVerificationFailureReason =
  | "validation"
  | "rate-limited"
  | "csrf"
  | "network"
  | "timeout"
  | "service-unavailable"
  | "unexpected";

export interface ResendVerificationFailure {
  reason: ResendVerificationFailureReason;
  message: string;
  fieldError?: string;
  cooldownSeconds?: number;
}
