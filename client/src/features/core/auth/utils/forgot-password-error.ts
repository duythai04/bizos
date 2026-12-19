import { ApiError } from "@/lib/http";

export interface ForgotPasswordError {
  message: string;
  retryAfterSeconds: number;
}

function createError(
  message: string,
  retryAfterSeconds = 0,
): ForgotPasswordError {
  return {
    message,
    retryAfterSeconds,
  };
}

export function getForgotPasswordError(error: unknown): ForgotPasswordError {
  if (!(error instanceof ApiError)) {
    return createError("Đã xảy ra lỗi. Vui lòng thử lại.");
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
      seconds,
    );
  }

  switch (error.code) {
    case "VALIDATION_ERROR":
      return createError("Địa chỉ email không hợp lệ.");

    case "INVALID_CSRF_TOKEN":
      return createError("Phiên yêu cầu không hợp lệ. Vui lòng thử lại.");

    case "RATE_LIMIT_UNAVAILABLE":
      return createError(
        "Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.",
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

  return createError(
    "Không thể gửi yêu cầu đặt lại mật khẩu. Vui lòng thử lại sau.",
  );
}
