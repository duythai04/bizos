import { useEffect, useRef } from "react";

import { CheckCircle2, Mail, ArrowRight, RefreshCw } from "lucide-react";

import { Link } from "react-router-dom";

import { paths } from "@/routes/paths";
import { Button } from "@/components/ui/button";

interface RegisterSuccessProps {
  email: string;
}

export function RegisterSuccess({ email }: RegisterSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="size-8" aria-hidden="true" />
      </div>

      <div className="space-y-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight outline-none"
        >
          Tạo tài khoản thành công!
        </h2>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Tài khoản BizOS của bạn đã được tạo. Vui lòng kiểm tra email để hoàn
          tất quá trình kích hoạt tài khoản.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border bg-muted/40 p-4">
        <Mail
          className="mt-0.5 size-5 shrink-0 text-primary"
          aria-hidden="true"
        />

        <div className="min-w-0 space-y-1">
          <p className="text-xs text-muted-foreground">Địa chỉ email đăng ký</p>

          <p className="break-all text-sm font-semibold">{email}</p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Các bước tiếp theo</h3>

        <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>Mở hộp thư email của bạn.</li>

          <li>Tìm email xác thực tài khoản từ BizOS.</li>

          <li>Nhấn vào liên kết xác thực trong email.</li>

          <li>Đăng nhập sau khi tài khoản được kích hoạt.</li>
        </ol>
      </div>

      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <h3 className="text-sm font-semibold text-amber-900">
          Chưa nhận được email xác thực?
        </h3>

        <p className="text-sm leading-relaxed text-amber-900">
          Nếu chưa nhận được email, hãy kiểm tra thư mục Spam hoặc Thư rác.
        </p>

        <p className="text-sm leading-relaxed text-amber-900">
          Bạn cũng có thể yêu cầu gửi lại liên kết xác thực mới.
        </p>

        <Link
          to={paths.auth.resendVerification}
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Gửi lại email xác thực
        </Link>
      </div>

      <Button asChild className="h-12 w-full gap-2">
        <Link to={paths.auth.login}>
          Đi đến trang đăng nhập
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}
