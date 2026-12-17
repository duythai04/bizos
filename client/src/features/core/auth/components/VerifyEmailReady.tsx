import { MailCheck, ShieldCheck, ArrowRight } from "lucide-react";

import { Link } from "react-router-dom";

import { paths } from "@/routes/paths";

import { SubmitButton } from "./SubmitButton";

interface VerifyEmailReadyProps {
  isVerifying: boolean;
  onVerify: () => void;
}

export function VerifyEmailReady({
  isVerifying,
  onVerify,
}: VerifyEmailReadyProps) {
  return (
    <div className="space-y-6" aria-busy={isVerifying}>
      <div
        className="flex size-16 items-center
          justify-center rounded-2xl
          bg-emerald-100 text-emerald-700"
      >
        <MailCheck className="size-8" aria-hidden="true" />
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl font-bold tracking-tight">
          Xác nhận địa chỉ email
        </h2>

        <p
          className="text-sm leading-relaxed
            text-muted-foreground"
        >
          Nhấn nút bên dưới để xác thực địa chỉ email và kích hoạt tài khoản
          BizOS của bạn.
        </p>
      </div>

      <div
        className="flex items-start gap-3
          rounded-xl border bg-muted/40 p-4"
      >
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0
            text-primary"
          aria-hidden="true"
        />

        <div className="space-y-1">
          <p className="text-sm font-semibold">Xác thực tài khoản an toàn</p>

          <p
            className="text-sm leading-relaxed
              text-muted-foreground"
          >
            Liên kết xác thực chỉ có thể được sử dụng một lần và có thời hạn sử
            dụng giới hạn.
          </p>
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onVerify();
        }}
      >
        <SubmitButton
          loading={isVerifying}
          loadingText="Đang xác thực email..."
        >
          Xác thực email
          <ArrowRight className="size-4" aria-hidden="true" />
        </SubmitButton>
      </form>

      <p
        className="text-center text-sm
          text-muted-foreground"
      >
        Đã xác thực tài khoản?{" "}
        <Link
          to={paths.auth.login}
          className="font-semibold text-primary
            hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
