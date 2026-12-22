import { ApiError } from "@/lib/http/api-error";

import type {
  ChangePasswordError,
  ChangePasswordErrorKind,
  ChangePasswordField,
  ChangePasswordFieldErrors,
} from "../types/change-password.types";

const uncertainMessage =
  "Không thể xác định kết quả đổi mật khẩu. Vui lòng đăng nhập lại trước khi tiếp tục.";

export function createChangePasswordError(
  kind: ChangePasswordErrorKind,

  message: string,

  outcome: ChangePasswordError["outcome"] = "rejected",

  fieldErrors: ChangePasswordFieldErrors = {},

  retryAfterSeconds = 0,
): ChangePasswordError {
  return {
    kind,

    message,

    outcome,

    fieldErrors,

    retryAfterSeconds,
  };
}

function mapValidationField(field: string): ChangePasswordField | null {
  switch (field) {
    case "currentPassword":
    case "currentPasswordByteLengthValid":
      return "currentPassword";

    case "newPassword":
    case "newPasswordByteLengthValid":
      return "newPassword";

    case "confirmPassword":
    case "confirmPasswordByteLengthValid":
      return "confirmPassword";

    default:
      return null;
  }
}

function normalizeRetryAfter(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value <= 0) {
    return 60;
  }

  return Math.min(
    7 * 24 * 60 * 60,

    Math.ceil(value),
  );
}

export function getChangePasswordError(error: unknown): ChangePasswordError {
  if (!(error instanceof ApiError)) {
    return createChangePasswordError(
      "unknown",

      uncertainMessage,

      "unknown",
    );
  }

  if (error.kind === "invalid-response") {
    return createChangePasswordError(
      "invalid-response",

      uncertainMessage,

      "unknown",
    );
  }

  if (error.isNetworkError) {
    return createChangePasswordError(
      "network",

      uncertainMessage,

      "unknown",
    );
  }

  if (error.isTimeout) {
    return createChangePasswordError(
      "timeout",

      uncertainMessage,

      "unknown",
    );
  }

  if (error.isCancelled) {
    return createChangePasswordError(
      "cancelled",

      uncertainMessage,

      "unknown",
    );
  }

  if (error.isUnauthorized) {
    return createChangePasswordError(
      "unauthorized",

      "Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.",
    );
  }

  if (error.isForbidden) {
    return createChangePasswordError(
      "forbidden",

      "Yêu cầu không được phép thực hiện. Vui lòng thử lại.",
    );
  }

  if (error.isRateLimited) {
    return createChangePasswordError(
      "rate-limit",

      "Bạn đã gửi quá nhiều yêu cầu đổi mật khẩu. Vui lòng thử lại sau.",

      "rejected",

      {},

      normalizeRetryAfter(error.retryAfterSeconds),
    );
  }

  if (error.status === 503 && error.code === "RATE_LIMIT_UNAVAILABLE") {
    return createChangePasswordError(
      "rate-limit-unavailable",

      "Hệ thống đang tạm thời không thể xử lý yêu cầu. Vui lòng thử lại sau.",
    );
  }

  if (error.isValidationError) {
    const fieldErrors: ChangePasswordFieldErrors = {};

    for (const fieldError of error.errors) {
      const field = mapValidationField(fieldError.field);

      if (field) {
        fieldErrors[field] = "Mật khẩu không hợp lệ.";
      }
    }

    return createChangePasswordError(
      "validation",

      "Thông tin mật khẩu chưa hợp lệ.",

      "rejected",

      fieldErrors,
    );
  }

  if (error.status === 400 && error.code === "INVALID_CURRENT_PASSWORD") {
    return createChangePasswordError(
      "invalid-current-password",

      "Mật khẩu hiện tại không chính xác.",

      "rejected",

      {
        currentPassword: "Mật khẩu hiện tại không chính xác.",
      },
    );
  }

  if (error.status === 400 && error.code === "PASSWORD_UNCHANGED") {
    return createChangePasswordError(
      "password-unchanged",

      "Mật khẩu mới không được trùng với mật khẩu hiện tại.",

      "rejected",

      {
        newPassword: "Mật khẩu mới không được trùng với mật khẩu hiện tại.",
      },
    );
  }

  if (error.status === 400 && error.code === "PASSWORD_MISMATCH") {
    return createChangePasswordError(
      "password-mismatch",

      "Mật khẩu xác nhận không khớp.",

      "rejected",

      {
        confirmPassword: "Mật khẩu xác nhận không khớp.",
      },
    );
  }

  if (error.status === 400 && error.code === "INVALID_PASSWORD") {
    return createChangePasswordError(
      "invalid-password",

      "Mật khẩu mới không đáp ứng yêu cầu bảo mật.",

      "rejected",

      {
        newPassword: "Mật khẩu mới không đáp ứng yêu cầu bảo mật.",
      },
    );
  }

  if (error.isServerError) {
    return createChangePasswordError(
      "server",

      uncertainMessage,

      "unknown",
    );
  }

  return createChangePasswordError(
    "unknown",

    uncertainMessage,

    "unknown",
  );
}
