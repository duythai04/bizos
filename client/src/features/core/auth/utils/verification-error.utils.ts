import { isApiError } from "@/lib/http";

import type { VerificationFailure } from "../types/verification.types";

export function mapVerificationError(error: unknown): VerificationFailure {
  if (!isApiError(error)) {
    return {
      reason: "unexpected",
      message:
        "Đã xảy ra lỗi không mong muốn. Vui lòng kiểm tra lại trạng thái tài khoản.",
      retryable: false,
    };
  }

  if (error.isNetworkError) {
    return {
      reason: "network",
      message:
        "Không thể kết nối đến hệ thống. Yêu cầu xác thực có thể chưa hoàn tất. Vui lòng kiểm tra kết nối và thử lại.",
      retryable: true,
    };
  }

  if (error.isTimeout) {
    return {
      reason: "timeout",
      message:
        "Yêu cầu xác thực mất quá nhiều thời gian. Tài khoản có thể đã được kích hoạt. Bạn có thể thử đăng nhập hoặc thử xác thực lại.",
      retryable: true,
    };
  }

  if (error.code === "INVALID_CSRF_TOKEN") {
    return {
      reason: "csrf",
      message: "Phiên bảo mật đã thay đổi. Vui lòng thử lại.",
      retryable: true,
    };
  }

  if (error.status === 429) {
    const seconds = error.retryAfterSeconds;

    return {
      reason: "rate-limited",
      message:
        seconds !== undefined && seconds > 0
          ? `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${seconds} giây.`
          : "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
      retryable: true,
    };
  }

  if (error.code === "INVALID_TOKEN" || error.code === "VALIDATION_ERROR") {
    return {
      reason: "invalid-token",
      message:
        "Liên kết xác thực không hợp lệ, đã hết hạn hoặc đã được sử dụng. Nếu bạn đã xác thực tài khoản, hãy thử đăng nhập.",
      retryable: false,
    };
  }

  if (error.status === 503) {
    return {
      reason: "service-unavailable",
      message: "Dịch vụ xác thực đang tạm gián đoạn. Vui lòng thử lại sau.",
      retryable: true,
    };
  }

  if (error.isServerError) {
    return {
      reason: "service-unavailable",
      message:
        "Hệ thống đang gặp sự cố. Vui lòng thử đăng nhập để kiểm tra trạng thái tài khoản hoặc thử lại sau.",
      retryable: true,
    };
  }

  return {
    reason: "unexpected",
    message:
      "Không thể xác thực tài khoản. Vui lòng kiểm tra lại liên kết hoặc thử đăng nhập.",
    retryable: false,
  };
}
