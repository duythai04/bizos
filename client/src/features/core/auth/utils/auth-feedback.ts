import type { AuthAnonymousReason, AuthState } from "../types/auth-state.types";

export type AuthFeedbackTone = "success" | "warning";

export type AuthFeedbackRole = "status" | "alert";

interface AuthFeedbackContent {
  readonly tone: AuthFeedbackTone;

  readonly role: AuthFeedbackRole;

  readonly message: string;
}

export interface GlobalAuthFeedback extends AuthFeedbackContent {
  readonly scope: "global";
}

export interface LoginAuthFeedback extends AuthFeedbackContent {
  readonly scope: "login";

  readonly title: string;
}

export type AuthFeedback = GlobalAuthFeedback | LoginAuthFeedback;

export function resolveAnonymousAuthFeedback(
  reason: AuthAnonymousReason,
): AuthFeedback | null {
  switch (reason) {
    case "logout":
      return {
        scope: "global",

        tone: "success",

        role: "status",

        message: "Bạn đã đăng xuất thành công.",
      };

    case "logout-all":
      return {
        scope: "global",

        tone: "success",

        role: "status",

        message: "Bạn đã đăng xuất tất cả thiết bị thành công.",
      };

    case "expired":
      return {
        scope: "global",

        tone: "warning",

        role: "alert",

        message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
      };

    case "remote-logout":
      return {
        scope: "global",

        tone: "warning",

        role: "status",

        message: "Bạn đã đăng xuất từ một tab khác.",
      };

    case "remote-password-reset":
      return {
        scope: "global",

        tone: "warning",

        role: "status",

        message: "Mật khẩu đã được đặt lại. Vui lòng đăng nhập lại.",
      };

    case "remote-session-changed":
      return {
        scope: "global",

        tone: "warning",

        role: "status",

        message:
          "Phiên đăng nhập đã thay đổi ở tab khác. Vui lòng tải lại trang hoặc đăng nhập lại.",
      };

    case "password-changed":
      return {
        scope: "login",

        tone: "success",

        role: "status",

        title: "Đổi mật khẩu thành công",

        message:
          "Tất cả phiên đăng nhập trước đó đã được thu hồi. Vui lòng đăng nhập lại bằng mật khẩu mới.",
      };

    case "remote-password-changed":
      return {
        scope: "login",

        tone: "warning",

        role: "status",

        title: "Mật khẩu tài khoản đã thay đổi",

        message:
          "Phiên đăng nhập hiện tại đã kết thúc. Vui lòng đăng nhập lại bằng mật khẩu mới.",
      };

    case "password-change-uncertain":
      return {
        scope: "login",

        tone: "warning",

        role: "alert",

        title: "Chưa thể xác nhận kết quả đổi mật khẩu",

        message:
          "Vui lòng đăng nhập lại để xác minh tài khoản. Nếu không thể đăng nhập, hãy sử dụng chức năng quên mật khẩu.",
      };

    case "manual":
    case "no-session":
    case "password-reset":
      return null;

    default:
      return null;
  }
}

export function resolveGlobalAuthFeedback(
  state: AuthState,
): GlobalAuthFeedback | null {
  if (state.status === "unavailable") {
    return {
      scope: "global",

      tone: "warning",

      role: "status",

      message:
        "Không thể khôi phục phiên đăng nhập. Vui lòng kiểm tra kết nối hoặc tải lại trang.",
    };
  }

  if (state.status !== "anonymous") {
    return null;
  }

  const feedback = resolveAnonymousAuthFeedback(state.reason);

  return feedback?.scope === "global" ? feedback : null;
}

export function resolveLoginAuthFeedback(
  reason: AuthAnonymousReason | null,
): LoginAuthFeedback | null {
  if (!reason) {
    return null;
  }

  const feedback = resolveAnonymousAuthFeedback(reason);

  return feedback?.scope === "login" ? feedback : null;
}
