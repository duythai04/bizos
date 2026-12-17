import { useEffect, useRef } from "react";

import { CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

export function VerifyEmailSuccess() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="space-y-6">
      <div
        className="flex size-16 items-center
          justify-center rounded-2xl
          bg-emerald-100 text-emerald-700"
      >
        <CheckCircle2 className="size-8" aria-hidden="true" />
      </div>

      <div className="space-y-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold
            tracking-tight outline-none"
        >
          Xác thực email thành công!
        </h2>

        <p
          className="text-sm leading-relaxed
            text-muted-foreground"
        >
          Tài khoản BizOS của bạn đã được kích hoạt. Bạn có thể đăng nhập và bắt
          đầu sử dụng hệ thống.
        </p>
      </div>

      <div
        className="flex items-start gap-3
          rounded-xl border border-emerald-200
          bg-emerald-50 p-4"
      >
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0
            text-emerald-700"
          aria-hidden="true"
        />

        <div className="space-y-1">
          <p
            className="text-sm font-semibold
              text-emerald-900"
          >
            Tài khoản đã được kích hoạt
          </p>

          <p
            className="text-sm leading-relaxed
              text-emerald-800"
          >
            Địa chỉ email của bạn đã được xác thực thành công.
          </p>
        </div>
      </div>

      <Button asChild className="h-12 w-full gap-2">
        <Link to={paths.auth.login}>
          Đăng nhập ngay
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}
