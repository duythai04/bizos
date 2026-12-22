import { CheckCircle2, CircleAlert, ShieldCheck } from "lucide-react";

import type { AuthAnonymousReason } from "../types/auth-state.types";

interface PasswordChangeLoginNoticeProps {
  reason: AuthAnonymousReason | null;
}

export function PasswordChangeLoginNotice({
  reason,
}: PasswordChangeLoginNoticeProps) {
  if (reason === "password-changed") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl
          border border-emerald-200 bg-emerald-50
          p-4 text-sm text-emerald-800"
      >
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

        <div className="space-y-1">
          <p className="font-semibold">Đổi mật khẩu thành công</p>

          <p className="leading-relaxed">
            Tất cả phiên đăng nhập trước đó đã được thu hồi. Vui lòng đăng nhập
            lại bằng mật khẩu mới.
          </p>
        </div>
      </div>
    );
  }

  if (reason === "remote-password-changed") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl
          border border-amber-200 bg-amber-50
          p-4 text-sm text-amber-900"
      >
        <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

        <div className="space-y-1">
          <p className="font-semibold">Mật khẩu tài khoản đã thay đổi</p>

          <p className="leading-relaxed">
            Phiên đăng nhập hiện tại đã kết thúc. Vui lòng đăng nhập lại bằng
            mật khẩu mới.
          </p>
        </div>
      </div>
    );
  }

  if (reason === "password-change-uncertain") {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl
          border border-amber-200 bg-amber-50
          p-4 text-sm text-amber-900"
      >
        <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

        <div className="space-y-1">
          <p className="font-semibold">
            Chưa thể xác nhận kết quả đổi mật khẩu
          </p>

          <p className="leading-relaxed">
            Vui lòng đăng nhập lại để xác minh tài khoản. Nếu không thể đăng
            nhập, hãy sử dụng chức năng quên mật khẩu.
          </p>
        </div>
      </div>
    );
  }

  return null;
}
