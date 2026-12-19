import { ApiError } from "@/lib/http";

export function getLogoutError(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "Không thể đăng xuất. Vui lòng thử lại.";
  }

  if (error.code === "INVALID_CSRF_TOKEN") {
    return "Phiên yêu cầu không hợp lệ. Vui lòng thử đăng xuất lại.";
  }

  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Không thể xác nhận đăng xuất.";
  }

  if (error.status === 403) {
    return "Yêu cầu đăng xuất không được phép.";
  }

  if (error.status === 429) {
    return "Có quá nhiều yêu cầu. Vui lòng thử lại sau.";
  }

  if (error.isNetworkError) {
    return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.";
  }

  if (error.isTimeout) {
    return "Yêu cầu đăng xuất đã hết thời gian chờ. Vui lòng thử lại.";
  }

  if (error.status === 503) {
    return "Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.";
  }

  return "Không thể đăng xuất. Vui lòng thử lại.";
}
