import { isApiError } from "@/lib/http";

import { AUTH_VALIDATION_MESSAGES as messages } from "../constants/auth-validation.messages";

import type { RegisterFormInput } from "../schemas";

export type RegisterField = keyof RegisterFormInput;

export interface RegisterErrorResult {
  message: string | null;
  fieldErrors: Partial<Record<RegisterField, string>>;
}

const fieldMessages: Record<RegisterField, string> = {
  fullName: "Họ và tên không hợp lệ.",
  email: messages.email.invalid,
  password: "Mật khẩu không đáp ứng yêu cầu.",
  confirmPassword: messages.confirmPassword.mismatch,
};

function isRegisterField(field: string): field is RegisterField {
  return Object.prototype.hasOwnProperty.call(fieldMessages, field);
}

export function mapRegisterError(error: unknown): RegisterErrorResult {
  const result: RegisterErrorResult = {
    message: null,
    fieldErrors: {},
  };

  if (!isApiError(error)) {
    result.message = "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.";

    return result;
  }

  if (error.isCancelled) {
    return result;
  }

  if (error.isNetworkError) {
    result.message =
      "Không thể kết nối đến hệ thống. Vui lòng kiểm tra kết nối mạng.";

    return result;
  }

  if (error.isTimeout) {
    result.message =
      "Yêu cầu mất quá nhiều thời gian. Vui lòng kiểm tra email trước khi đăng ký lại.";

    return result;
  }

  if (error.isValidationError) {
    for (const fieldError of error.errors) {
      if (isRegisterField(fieldError.field)) {
        result.fieldErrors[fieldError.field] = fieldMessages[fieldError.field];
      }
    }

    result.message = "Vui lòng kiểm tra lại thông tin đăng ký.";

    return result;
  }

  if (error.code === "PASSWORD_MISMATCH") {
    result.fieldErrors.confirmPassword = messages.confirmPassword.mismatch;

    return result;
  }

  if (error.code === "INVALID_PASSWORD") {
    result.fieldErrors.password = fieldMessages.password;

    return result;
  }

  if (error.status === 409) {
    result.fieldErrors.email = "Địa chỉ email này đã được đăng ký.";

    return result;
  }

  if (error.code === "INVALID_CSRF_TOKEN") {
    result.message = "Phiên bảo mật đã thay đổi. Vui lòng thử lại.";

    return result;
  }

  if (error.status === 429) {
    const seconds = error.retryAfterSeconds;

    result.message =
      seconds !== undefined && seconds > 0
        ? `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${seconds} giây.`
        : "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.";

    return result;
  }

  if (error.status === 503) {
    result.message =
      "Dịch vụ đăng ký đang tạm gián đoạn. Vui lòng thử lại sau.";

    return result;
  }

  if (error.isForbidden) {
    result.message = "Yêu cầu đăng ký không được phép thực hiện.";

    return result;
  }

  if (error.isServerError) {
    result.message = "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.";

    return result;
  }

  if (error.status === 400) {
    result.message = "Thông tin đăng ký không hợp lệ. Vui lòng kiểm tra lại.";

    return result;
  }

  result.message = "Không thể hoàn tất đăng ký. Vui lòng thử lại.";

  return result;
}
