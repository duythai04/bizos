import { ApiError } from "@/lib/http/api-error";

import type { ProfileError } from "../types/user-profile.types";

export function getProfileError(error: unknown): ProfileError {
  if (error instanceof ApiError) {
    if (error.kind === "invalid-response") {
      return {
        kind: "invalid-response",

        message:
          "Máy chủ trả về thông tin tài khoản không hợp lệ. Vui lòng tải lại.",
      };
    }

    if (error.isUnauthorized) {
      return {
        kind: "unauthorized",

        message: "Không thể xác thực phiên đăng nhập. Vui lòng thử lại.",
      };
    }

    if (error.isForbidden) {
      return {
        kind: "forbidden",

        message: "Bạn không có quyền truy cập thông tin tài khoản.",
      };
    }

    if (error.isRateLimited) {
      return {
        kind: "rate-limit",

        message: "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
      };
    }

    if (error.isNetworkError) {
      return {
        kind: "network",

        message:
          "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.",
      };
    }

    if (error.isTimeout) {
      return {
        kind: "timeout",

        message: "Yêu cầu đã hết thời gian chờ. Vui lòng thử lại.",
      };
    }

    if (error.isServerError) {
      return {
        kind: "server",

        message: "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.",
      };
    }
  }

  return {
    kind: "unknown",

    message: "Không thể tải thông tin cá nhân. Vui lòng thử lại.",
  };
}
