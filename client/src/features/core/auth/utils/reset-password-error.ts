import { ApiError } from "@/lib/http";

export interface ResetPasswordError {
  message: string;
  invalidToken: boolean;
  retryAfterSeconds: number;
}

function createError(
  message: string,
  invalidToken = false,
  retryAfterSeconds = 0,
): ResetPasswordError {
  return {
    message,
    invalidToken,
    retryAfterSeconds,
  };
}

export function getResetPasswordError(error: unknown): ResetPasswordError {
  if (!(error instanceof ApiError)) {
    return createError("Đã xảy ra lỗi. Vui lòng thử lại.");
  }

  switch (error.code) {
    case "INVALID_TOKEN":
      return createError(
        "Liên kết đặt lại mật khẩu không hợp lệ, đã hết hạn hoặc đã được sử dụng.",
        true,
      );

    case "INVALID_PASSWORD":
      return createError("Mật khẩu mới không đáp ứng yêu cầu bảo mật.");

    case "PASSWORD_MISMATCH":
      return createError("Mật khẩu xác nhận không khớp.");

    case "VALIDATION_ERROR":
      return createError("Thông tin đặt lại mật khẩu không hợp lệ.");

    case "INVALID_CSRF_TOKEN":
      return createError("Phiên yêu cầu không hợp lệ. Vui lòng thử lại.");

    case "RATE_LIMIT_UNAVAILABLE":
      return createError(
        "Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.",
      );
  }

  if (error.status === 429) {
    const retryAfter =
      "retryAfterSeconds" in error ? error.retryAfterSeconds : undefined;

    const seconds =
      typeof retryAfter === "number" &&
      Number.isFinite(retryAfter) &&
      retryAfter > 0
        ? Math.ceil(retryAfter)
        : 60;

    return createError(
      "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
      false,
      seconds,
    );
  }

  if (error.isNetworkError) {
    return createError(
      "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.",
    );
  }

  if (error.isTimeout) {
    return createError("Yêu cầu đã hết thời gian chờ. Vui lòng thử lại.");
  }

  return createError("Không thể đặt lại mật khẩu. Vui lòng thử lại sau.");
}
