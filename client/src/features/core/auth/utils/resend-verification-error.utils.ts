import { isApiError } from "@/lib/http";

import {
  RESEND_VERIFICATION_MESSAGES,
  RESEND_VERIFICATION_POLICY,
} from "../constants/resend-verification.constants";

import type { ResendVerificationFailure } from "../types/resend-verification.types";

function resolveRetryAfter(
  value: number | undefined,
  fallback: number,
): number {
  if (value === undefined || !Number.isSafeInteger(value) || value < 0) {
    return fallback;
  }

  return value;
}

export function mapResendVerificationError(
  error: unknown,
): ResendVerificationFailure {
  if (!isApiError(error)) {
    return {
      reason: "unexpected",
      message: RESEND_VERIFICATION_MESSAGES.unexpected,
    };
  }

  if (error.isNetworkError) {
    return {
      reason: "network",
      message: RESEND_VERIFICATION_MESSAGES.network,
    };
  }

  if (error.isTimeout) {
    return {
      reason: "timeout",
      message: RESEND_VERIFICATION_MESSAGES.timeout,
    };
  }

  if (error.code === "INVALID_CSRF_TOKEN") {
    return {
      reason: "csrf",
      message: RESEND_VERIFICATION_MESSAGES.csrf,
    };
  }

  if (error.status === 429) {
    const seconds = resolveRetryAfter(
      error.retryAfterSeconds,
      RESEND_VERIFICATION_POLICY.defaultRetryAfterSeconds,
    );

    return {
      reason: "rate-limited",
      message:
        seconds > 0
          ? `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${seconds} giây.`
          : "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại.",
      cooldownSeconds: seconds,
    };
  }

  if (error.code === "VALIDATION_ERROR") {
    return {
      reason: "validation",
      message: RESEND_VERIFICATION_MESSAGES.invalidEmail,
      fieldError: RESEND_VERIFICATION_MESSAGES.invalidEmail,
    };
  }

  if (error.status === 503) {
    return {
      reason: "service-unavailable",
      message: RESEND_VERIFICATION_MESSAGES.unavailable,
      cooldownSeconds: resolveRetryAfter(
        error.retryAfterSeconds,
        RESEND_VERIFICATION_POLICY.unavailableRetryAfterSeconds,
      ),
    };
  }

  if (error.isServerError) {
    return {
      reason: "service-unavailable",
      message: RESEND_VERIFICATION_MESSAGES.unavailable,
    };
  }

  return {
    reason: "unexpected",
    message: RESEND_VERIFICATION_MESSAGES.unexpected,
  };
}
