import { ApiError } from "@/lib/http/api-error";

import type {
  UpdateProfileError,
  UpdateProfileErrorKind,
  UpdateProfileFieldErrors,
} from "../types/update-profile.types";

export function createUpdateProfileError(
  kind: UpdateProfileErrorKind,

  message: string,

  outcome: UpdateProfileError["outcome"] = "rejected",

  fieldErrors: UpdateProfileFieldErrors = {},
): UpdateProfileError {
  return {
    kind,
    message,
    outcome,
    fieldErrors,
  };
}

export function getUpdateProfileError(error: unknown): UpdateProfileError {
  if (!(error instanceof ApiError)) {
    return createUpdateProfileError(
      "unknown",
      "Không thể xác định kết quả cập nhật. Vui lòng tải lại hồ sơ.",
      "unknown",
    );
  }

  if (error.isValidationError) {
    const fieldErrors: UpdateProfileFieldErrors = {};

    for (const fieldError of error.errors) {
      if (
        fieldError.field === "fullName" ||
        fieldError.field === "phoneNumber"
      ) {
        fieldErrors[fieldError.field] = fieldError.message;
      }
    }

    return createUpdateProfileError(
      "validation",
      "Thông tin cập nhật chưa hợp lệ.",
      "rejected",
      fieldErrors,
    );
  }

  if (error.isUnauthorized) {
    return createUpdateProfileError(
      "unauthorized",
      "Phiên đăng nhập không còn hợp lệ. Vui lòng kiểm tra lại phiên.",
    );
  }

  if (error.isForbidden) {
    return createUpdateProfileError(
      "forbidden",
      "Không thể cập nhật thông tin tài khoản.",
    );
  }

  if (error.isRateLimited) {
    return createUpdateProfileError(
      "rate-limit",
      "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
    );
  }

  if (error.isNetworkError) {
    return createUpdateProfileError(
      "network",
      "Mất kết nối. Vui lòng kiểm tra kết nối và tải lại hồ sơ.",
      "unknown",
    );
  }

  if (error.isTimeout) {
    return createUpdateProfileError(
      "timeout",
      "Yêu cầu quá thời gian chờ. Vui lòng tải lại hồ sơ.",
      "unknown",
    );
  }

  if (error.isCancelled) {
    return createUpdateProfileError(
      "cancelled",
      "Yêu cầu bị gián đoạn. Vui lòng tải lại hồ sơ.",
      "unknown",
    );
  }

  if (error.kind === "invalid-response") {
    return createUpdateProfileError(
      "invalid-response",
      "Phản hồi cập nhật không hợp lệ. Vui lòng tải lại hồ sơ.",
      "unknown",
    );
  }

  if (error.isServerError) {
    return createUpdateProfileError(
      "server",
      "Hệ thống gặp sự cố. Vui lòng tải lại hồ sơ.",
      "unknown",
    );
  }

  return createUpdateProfileError(
    "unknown",
    "Không thể xác định kết quả cập nhật. Vui lòng tải lại hồ sơ.",
    "unknown",
  );
}
