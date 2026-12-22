import { AUTH_VALIDATION_MESSAGES } from "../../auth/constants/auth-validation.messages";

export const CHANGE_PASSWORD_VALIDATION_MESSAGES = {
  unchanged: "Mật khẩu mới không được trùng với mật khẩu hiện tại.",

  mismatch: AUTH_VALIDATION_MESSAGES.confirmPassword.mismatch,
} as const;
