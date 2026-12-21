import { ApiError } from "@/lib/http/api-error";

import type {
  SessionManagementError,
  SessionManagementErrorReason,
} from "../types/session-management.types";

export function createSessionError(
  reason: SessionManagementErrorReason,
  message: string,
  retryAfterSeconds: number | null = null,
): SessionManagementError {
  return {
    reason,
    message,
    retryAfterSeconds,
  };
}

export function createUncertainSessionError(): SessionManagementError {
  return createSessionError(
    "uncertain",
    "Chưa thể xác nhận kết quả thao tác. Vui lòng tải lại danh sách phiên đăng nhập.",
  );
}

export function isSessionRequestCancelled(error: unknown): boolean {
  return (
    (error instanceof ApiError && error.isCancelled) ||
    (error instanceof Error && error.name === "AbortError")
  );
}

export function getSessionManagementError(
  error: unknown,

  mutation = false,
): SessionManagementError {
  if (!(error instanceof ApiError)) {
    return mutation
      ? createUncertainSessionError()
      : createSessionError("unknown", "Đã xảy ra lỗi. Vui lòng thử lại sau.");
  }

  if (error.code === "INVALID_CSRF_TOKEN") {
    return createSessionError(
      "csrf",
      "Không thể xác minh yêu cầu. Vui lòng thử lại.",
    );
  }

  if (error.isUnauthorized) {
    return createSessionError(
      "unauthorized",
      "Không thể xác minh phiên đăng nhập hiện tại.",
    );
  }

  if (error.isForbidden) {
    return createSessionError(
      "forbidden",
      "Bạn không có quyền thực hiện thao tác này.",
    );
  }

  if (error.status === 404) {
    return createSessionError(
      "not-found",
      "Phiên đăng nhập không còn tồn tại.",
    );
  }

  if (error.isRateLimited) {
    const retryAfter = error.retryAfterSeconds;

    return createSessionError(
      "rate-limited",
      "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
      typeof retryAfter === "number" &&
        Number.isFinite(retryAfter) &&
        retryAfter > 0
        ? Math.ceil(retryAfter)
        : null,
    );
  }

  if (error.isNetworkError) {
    return mutation
      ? createUncertainSessionError()
      : createSessionError("network", "Không thể kết nối đến BizOS.");
  }

  if (error.isTimeout) {
    return mutation
      ? createUncertainSessionError()
      : createSessionError("timeout", "Yêu cầu đã hết thời gian chờ.");
  }

  if (error.kind === "invalid-response") {
    return mutation
      ? createUncertainSessionError()
      : createSessionError(
          "invalid-response",
          "Dữ liệu phiên đăng nhập không hợp lệ.",
        );
  }

  if (error.kind === "cancelled" && mutation) {
    return createUncertainSessionError();
  }

  if (error.isServerError) {
    return mutation
      ? createUncertainSessionError()
      : createSessionError(
          "server",
          "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.",
        );
  }

  return mutation
    ? createUncertainSessionError()
    : createSessionError("unknown", "Không thể xử lý yêu cầu.");
}
