import { AUTH_PASSWORD_POLICY, AUTH_USER_POLICY } from "./auth.constants";

export const AUTH_VALIDATION_MESSAGES = {
  email: {
    required: "Vui lòng nhập địa chỉ email.",
    invalid: "Địa chỉ email không hợp lệ.",
    maxLength: `Email không được vượt quá ${AUTH_USER_POLICY.emailMaxLength} ký tự.`,
  },

  fullName: {
    required: "Vui lòng nhập họ và tên.",
    minLength: `Họ và tên phải có ít nhất ${AUTH_USER_POLICY.fullNameMinLength} ký tự.`,
    maxLength: `Họ và tên không được vượt quá ${AUTH_USER_POLICY.fullNameMaxLength} ký tự.`,
  },

  password: {
    required: "Vui lòng nhập mật khẩu.",
    minLength: `Mật khẩu phải có ít nhất ${AUTH_PASSWORD_POLICY.minLength} ký tự.`,
    maxBytes: `Mật khẩu không được vượt quá ${AUTH_PASSWORD_POLICY.maxUtf8Bytes} byte UTF-8.`,
  },

  confirmPassword: {
    required: "Vui lòng xác nhận mật khẩu.",
    mismatch: "Mật khẩu xác nhận không khớp.",
    maxBytes: `Mật khẩu xác nhận không được vượt quá ${AUTH_PASSWORD_POLICY.maxUtf8Bytes} byte UTF-8.`,
  },

  token: {
    required: "Mã xác thực không được để trống.",
    invalid: "Mã xác thực không hợp lệ.",
  },
} as const;
