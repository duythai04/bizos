export const RESEND_VERIFICATION_POLICY = {
  cooldownSeconds: 60,
  defaultRetryAfterSeconds: 60,
  unavailableRetryAfterSeconds: 5,
} as const;

export const RESEND_VERIFICATION_MESSAGES = {
  accepted:
    "Nếu địa chỉ email này thuộc một tài khoản chưa được xác thực và đủ điều kiện, bạn sẽ nhận được email xác thực mới.",

  network:
    "Không thể kết nối đến hệ thống. Vui lòng kiểm tra kết nối mạng và thử lại.",

  timeout:
    "Yêu cầu mất quá nhiều thời gian. Vui lòng kiểm tra hộp thư trước khi thử lại.",

  csrf: "Phiên bảo mật đã thay đổi. Vui lòng thử lại.",

  unavailable: "Dịch vụ gửi email đang tạm gián đoạn. Vui lòng thử lại sau.",

  unexpected: "Không thể xử lý yêu cầu. Vui lòng thử lại sau.",

  invalidEmail: "Vui lòng nhập địa chỉ email hợp lệ.",
} as const;
