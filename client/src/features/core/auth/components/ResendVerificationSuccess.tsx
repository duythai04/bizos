import { useEffect, useRef } from "react";

import { MailCheck, RefreshCw, ArrowRight, Clock3, Pencil } from "lucide-react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

import { RESEND_VERIFICATION_MESSAGES } from "../constants/resend-verification.constants";

interface ResendVerificationSuccessProps {
  email: string;

  remainingSeconds: number;

  isCoolingDown: boolean;

  isSubmitting: boolean;

  onResend: () => void;

  onEditEmail: () => void;
}

export function ResendVerificationSuccess({
  email,
  remainingSeconds,
  isCoolingDown,
  isSubmitting,
  onResend,
  onEditEmail,
}: ResendVerificationSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const disabled = isCoolingDown || isSubmitting;

  return (
    <div className="space-y-6" aria-busy={isSubmitting}>
      <div
        className="flex size-16 items-center
          justify-center rounded-2xl
          bg-emerald-100 text-emerald-700"
      >
        <MailCheck className="size-8" aria-hidden="true" />
      </div>

      <div className="space-y-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold
            tracking-tight outline-none"
        >
          Yêu cầu đã được tiếp nhận!
        </h2>

        <p
          className="text-sm leading-relaxed
            text-muted-foreground"
        >
          {RESEND_VERIFICATION_MESSAGES.accepted}
        </p>
      </div>

      <div
        className="rounded-xl border
          bg-muted/30 p-4"
      >
        <p
          className="text-xs font-medium
            text-muted-foreground"
        >
          Địa chỉ email đã nhập
        </p>

        <p
          className="mt-1 break-all
            text-sm font-semibold"
        >
          {email}
        </p>
      </div>

      <div
        className="rounded-xl border
          border-emerald-200
          bg-emerald-50 p-4"
      >
        <p
          className="text-sm font-semibold
            text-emerald-900"
        >
          Kiểm tra hộp thư của bạn
        </p>

        <p
          className="mt-2 text-sm
            leading-relaxed text-emerald-800"
        >
          Nếu chưa nhận được email, hãy kiểm tra thư mục Spam hoặc đợi một lúc
          trước khi gửi lại yêu cầu.
        </p>
      </div>

      {isCoolingDown && (
        <div
          className="flex items-center
            justify-center gap-2
            text-sm text-muted-foreground"
        >
          <Clock3 className="size-4" aria-hidden="true" />

          <span>
            Có thể gửi lại sau <strong>{remainingSeconds}</strong> giây
          </span>
        </div>
      )}

      <div className="space-y-3">
        <Button asChild className="h-12 w-full gap-2">
          <Link to={paths.auth.login}>
            Đi đến trang đăng nhập
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={onResend}
          className="h-12 w-full gap-2"
        >
          <RefreshCw
            className={isSubmitting ? "size-4 animate-spin" : "size-4"}
            aria-hidden="true"
          />

          {isSubmitting
            ? "Đang xử lý..."
            : isCoolingDown
              ? `Gửi lại sau ${remainingSeconds}s`
              : "Gửi lại email"}
        </Button>

        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          onClick={onEditEmail}
          className="h-12 w-full gap-2"
        >
          <Pencil className="size-4" aria-hidden="true" />
          Thay đổi địa chỉ email
        </Button>
      </div>
    </div>
  );
}
