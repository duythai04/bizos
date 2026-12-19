import { ApiError } from "@/lib/http";

export interface LoginError {
  message: string;
  emailUnverified: boolean;
  retryAfterSeconds: number;
}

function createError(
  message: string,
  emailUnverified = false,
  retryAfterSeconds = 0,
): LoginError {
  return {
    message,
    emailUnverified,
    retryAfterSeconds,
  };
}

export function getLoginError(error: unknown): LoginError {
  if (!(error instanceof ApiError)) {
    return createError("Đã xảy ra lỗi. Vui lòng thử lại.");
  }

  switch (error.code) {
    case "INVALID_CREDENTIALS":
      return createError("Email hoặc mật khẩu không chính xác.");

    case "EMAIL_NOT_VERIFIED":
      return createError(
        "Tài khoản chưa được xác thực email. Vui lòng xác thực email trước khi đăng nhập.",
        true,
      );

    case "ACCOUNT_DISABLED":
      return createError("Tài khoản hiện không thể đăng nhập.");

    case "ACCOUNT_SUSPENDED":
      return createError("Tài khoản hiện đang bị tạm khóa.");

    case "INVALID_CSRF_TOKEN":
      return createError(
        "Phiên yêu cầu không hợp lệ. Vui lòng thử đăng nhập lại.",
      );

    case "VALIDATION_ERROR":
      return createError(
        "Thông tin đăng nhập không hợp lệ. Vui lòng kiểm tra lại.",
      );

    case "RATE_LIMIT_UNAVAILABLE":
      return createError(
        "Dịch vụ đăng nhập tạm thời không khả dụng. Vui lòng thử lại sau.",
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
      "Bạn đã đăng nhập quá nhiều lần. Vui lòng thử lại sau.",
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

  if (error.status === 401) {
    return createError("Email hoặc mật khẩu không chính xác.");
  }

  if (error.status === 503) {
    return createError("Hệ thống đang tạm thời không khả dụng.");
  }

  return createError("Không thể đăng nhập. Vui lòng thử lại sau.");
}
