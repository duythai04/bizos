import { useEffect, useRef } from "react";

import { CircleAlert, RefreshCw, ArrowRight, Mail } from "lucide-react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";

import type { VerificationFailure } from "../types/verification.types";

interface VerifyEmailFailureProps {
  failure: VerificationFailure;
  onRetry: () => void;
}

export function VerifyEmailFailure({
  failure,
  onRetry,
}: VerifyEmailFailureProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const invalidLink =
    failure.reason === "missing-token" ||
    failure.reason === "malformed-token" ||
    failure.reason === "invalid-token";

  return (
    <div className="space-y-6">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <CircleAlert className="size-8" aria-hidden="true" />
      </div>

      <div className="space-y-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight outline-none"
        >
          {invalidLink
            ? "Liên kết xác thực không hợp lệ"
            : "Không thể xác thực email"}
        </h2>

        <p
          role="alert"
          className="text-sm leading-relaxed text-muted-foreground"
        >
          {failure.message}
        </p>
      </div>

      {invalidLink && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Bạn có thể làm gì?
          </p>

          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-amber-900">
            <li>Kiểm tra lại email xác thực mới nhất.</li>

            <li>Mở đầy đủ liên kết trong email.</li>

            <li>Yêu cầu gửi lại email nếu liên kết đã hết hạn.</li>

            <li>Thử đăng nhập nếu tài khoản đã được kích hoạt.</li>
          </ul>
        </div>
      )}

      <div className="space-y-3">
        {failure.retryable && (
          <Button type="button" onClick={onRetry} className="h-12 w-full gap-2">
            <RefreshCw className="size-4" aria-hidden="true" />
            Thử lại
          </Button>
        )}

        {invalidLink && (
          <Button
            asChild
            variant={failure.retryable ? "outline" : "default"}
            className="h-12 w-full gap-2"
          >
            <Link to={paths.auth.resendVerification}>
              <Mail className="size-4" aria-hidden="true" />
              Gửi lại email xác thực
            </Link>
          </Button>
        )}

        <Button
          asChild
          variant={failure.retryable || invalidLink ? "outline" : "default"}
          className="h-12 w-full gap-2"
        >
          <Link to={paths.auth.login}>
            Đi đến trang đăng nhập
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
