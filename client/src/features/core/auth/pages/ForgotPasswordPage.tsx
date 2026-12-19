import { useEffect, useRef, useState } from "react";

import { ArrowLeft, ArrowRight, MailCheck, LoaderCircle } from "lucide-react";

import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { paths } from "@/routes/paths";

import { AuthLayout } from "../layouts/AuthLayout";

import { authApi } from "../api/auth.api";

import { forgotPasswordSchema } from "../schemas";

import {
  getForgotPasswordError,
  type ForgotPasswordError,
} from "../utils/forgot-password-error";

type ForgotPasswordInput = z.input<typeof forgotPasswordSchema>;

type ForgotPasswordValues = z.output<typeof forgotPasswordSchema>;

export function ForgotPasswordPage() {
  const pendingRequest = useRef<AbortController | null>(null);

  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  const [submitting, setSubmitting] = useState(false);

  const [accepted, setAccepted] = useState(false);

  const [failure, setFailure] = useState<ForgotPasswordError | null>(null);

  const [retryAt, setRetryAt] = useState(0);

  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const form = useForm<ForgotPasswordInput, unknown, ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),

    defaultValues: {
      email: "",
    },

    mode: "onSubmit",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  useEffect(() => {
    return () => {
      pendingRequest.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (accepted) {
      successHeadingRef.current?.focus();
    }
  }, [accepted]);

  useEffect(() => {
    if (retryAt <= 0) {
      return;
    }

    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));

      setRemainingSeconds(remaining);

      if (remaining === 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [retryAt]);

  async function onSubmit(values: ForgotPasswordValues) {
    if (pendingRequest.current || Date.now() < retryAt) {
      return;
    }

    const controller = new AbortController();

    pendingRequest.current = controller;

    setSubmitting(true);
    setFailure(null);

    try {
      await authApi.forgotPassword(values, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      form.reset();

      setAccepted(true);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      const requestError = getForgotPasswordError(error);

      setFailure(requestError);

      if (requestError.retryAfterSeconds > 0) {
        setRemainingSeconds(requestError.retryAfterSeconds);

        setRetryAt(Date.now() + requestError.retryAfterSeconds * 1000);
      }
    } finally {
      if (pendingRequest.current === controller) {
        pendingRequest.current = null;

        if (!controller.signal.aborted) {
          setSubmitting(false);
        }
      }
    }
  }

  if (accepted) {
    return (
      <AuthLayout
        title="Kiểm tra email"
        description="Yêu cầu đặt lại mật khẩu đã được tiếp nhận."
      >
        <div className="space-y-6">
          <div
            className="flex size-16 items-center
              justify-center rounded-2xl
              bg-emerald-100 text-emerald-700"
          >
            <MailCheck className="size-8" aria-hidden="true" />
          </div>

          <div className="space-y-3">
            <h2
              ref={successHeadingRef}
              tabIndex={-1}
              className="text-xl font-semibold
                outline-none"
            >
              Yêu cầu đã được tiếp nhận
            </h2>

            <p
              role="status"
              className="text-sm leading-relaxed
                text-muted-foreground"
            >
              Nếu email của bạn đủ điều kiện, BizOS sẽ gửi một liên kết để đặt
              lại mật khẩu.
            </p>
          </div>

          <div
            className="rounded-xl border
              bg-muted/40 p-4"
          >
            <h3 className="text-sm font-semibold">Bạn cần làm gì tiếp theo?</h3>

            <ul
              className="mt-3 list-disc space-y-2
                pl-5 text-sm leading-relaxed
                text-muted-foreground"
            >
              <li>Kiểm tra hộp thư email.</li>

              <li>Kiểm tra thư mục Spam hoặc Thư rác.</li>

              <li>Mở liên kết đặt lại mật khẩu mới nhất.</li>

              <li>Tạo mật khẩu mới cho tài khoản.</li>
            </ul>
          </div>

          <Button asChild className="h-12 w-full gap-2">
            <Link to={paths.auth.login}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Quay lại đăng nhập
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => {
              setAccepted(false);
              setFailure(null);
            }}
          >
            Gửi yêu cầu khác
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Quên mật khẩu"
      description="Nhập email để yêu cầu đặt lại mật khẩu tài khoản BizOS."
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        aria-busy={submitting}
      >
        {failure && (
          <div
            role="alert"
            className="rounded-xl border
              border-red-200 bg-red-50 p-4
              text-sm text-red-800"
          >
            {failure.message}
          </div>
        )}

        <div className="space-y-2">
          <label
            htmlFor="forgot-password-email"
            className="text-sm font-medium"
          >
            Địa chỉ email
            <span aria-hidden="true" className="ml-1 text-destructive">
              *
            </span>
          </label>

          <Input
            {...register("email")}
            id="forgot-password-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            readOnly={submitting}
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={
              errors.email ? "forgot-password-email-error" : undefined
            }
            className="h-12"
          />

          {errors.email?.message && (
            <p
              id="forgot-password-email-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={submitting || remainingSeconds > 0}
          className="h-12 w-full gap-2"
        >
          {submitting ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
              Đang gửi yêu cầu...
            </>
          ) : remainingSeconds > 0 ? (
            `Thử lại sau ${remainingSeconds}s`
          ) : (
            <>
              Gửi liên kết đặt lại mật khẩu
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <div className="text-center">
          <Link
            to={paths.auth.login}
            className="inline-flex items-center
              gap-2 text-sm font-semibold
              text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Quay lại đăng nhập
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
