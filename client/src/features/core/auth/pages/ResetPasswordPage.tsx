import { useEffect, useRef, useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
} from "lucide-react";

import { Link, useLocation, useNavigate } from "react-router-dom";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import type { z } from "zod";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

import { AuthLayout } from "../layouts/AuthLayout";

import { PasswordInput } from "../components/PasswordInput";

import { PasswordStrength } from "../components/PasswordStrength";

import { authApi } from "../api/auth.api";

import { resetPasswordSchema } from "../schemas";

import { authStore } from "../stores/auth.store";

import { readResetPasswordToken } from "../utils/reset-password-token";

import {
  getResetPasswordError,
  type ResetPasswordError,
} from "../utils/reset-password-error";

type ResetPasswordInput = z.input<typeof resetPasswordSchema>;

type ResetPasswordValues = z.output<typeof resetPasswordSchema>;

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [token, setToken] = useState<string | null>(() =>
    readResetPasswordToken(location.hash),
  );

  const pendingRequest = useRef<AbortController | null>(null);

  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  const [submitting, setSubmitting] = useState(false);

  const [completed, setCompleted] = useState(false);

  const [failure, setFailure] = useState<ResetPasswordError | null>(null);

  const [retryAt, setRetryAt] = useState(0);

  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const form = useForm<ResetPasswordInput, unknown, ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),

    defaultValues: {
      token: token ?? "",
      password: "",
      confirmPassword: "",
    },

    mode: "onSubmit",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const password =
    useWatch({
      control: form.control,
      name: "password",
    }) ?? "";

  useEffect(() => {
    if (location.hash || location.search) {
      void navigate(
        {
          pathname: location.pathname,
          search: "",
          hash: "",
        },
        {
          replace: true,
        },
      );
    }
  }, [location.hash, location.search, location.pathname, navigate]);

  useEffect(() => {
    return () => {
      pendingRequest.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (completed) {
      successHeadingRef.current?.focus();
    }
  }, [completed]);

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

  async function onSubmit(values: ResetPasswordValues) {
    if (!token || pendingRequest.current || Date.now() < retryAt) {
      return;
    }

    const controller = new AbortController();

    pendingRequest.current = controller;

    setSubmitting(true);
    setFailure(null);

    try {
      await authApi.resetPassword(
        {
          token,
          password: values.password,
          confirmPassword: values.confirmPassword,
        },
        {
          signal: controller.signal,
        },
      );

      if (controller.signal.aborted) {
        return;
      }

      form.reset({
        token: "",
        password: "",
        confirmPassword: "",
      });

      setToken(null);

      authStore.clearSession("password-reset");
      setCompleted(true);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      const resetError = getResetPasswordError(error);

      setFailure(resetError);

      if (resetError.invalidToken) {
        setToken(null);

        form.reset({
          token: "",
          password: "",
          confirmPassword: "",
        });
      }

      if (resetError.retryAfterSeconds > 0) {
        setRemainingSeconds(resetError.retryAfterSeconds);

        setRetryAt(Date.now() + resetError.retryAfterSeconds * 1000);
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

  if (completed) {
    return (
      <AuthLayout
        title="Đặt lại mật khẩu thành công"
        description="Mật khẩu tài khoản BizOS của bạn đã được cập nhật."
      >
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
              ref={successHeadingRef}
              tabIndex={-1}
              className="text-xl font-semibold
                outline-none"
            >
              Mật khẩu đã được thay đổi
            </h2>

            <p
              role="status"
              className="text-sm leading-relaxed
                text-muted-foreground"
            >
              Bạn có thể đăng nhập vào BizOS bằng mật khẩu mới.
            </p>
          </div>

          <div
            className="rounded-xl border
              bg-muted/40 p-4"
          >
            <p className="text-sm leading-relaxed">
              Các phiên đăng nhập cũ của tài khoản đã được thu hồi. Vui lòng
              đăng nhập lại trên các thiết bị của bạn.
            </p>
          </div>

          <Button asChild className="h-12 w-full gap-2">
            <Link to={paths.auth.login}>
              Đăng nhập ngay
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (!token) {
    return (
      <AuthLayout
        title="Liên kết không hợp lệ"
        description="Không thể tiếp tục đặt lại mật khẩu."
      >
        <div className="space-y-6">
          <div
            className="flex size-16 items-center
              justify-center rounded-2xl
              bg-amber-100 text-amber-700"
          >
            <CircleAlert className="size-8" aria-hidden="true" />
          </div>

          <p
            role="alert"
            className="text-sm leading-relaxed
              text-muted-foreground"
          >
            {failure?.message ??
              "Liên kết đặt lại mật khẩu bị thiếu hoặc không đúng định dạng."}
          </p>

          <Button asChild className="h-12 w-full">
            <Link to={paths.auth.forgotPassword}>Yêu cầu liên kết mới</Link>
          </Button>

          <Button asChild variant="outline" className="h-12 w-full gap-2">
            <Link to={paths.auth.login}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Quay lại đăng nhập
            </Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Đặt lại mật khẩu"
      description="Tạo mật khẩu mới cho tài khoản BizOS của bạn."
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        aria-busy={submitting}
        className="space-y-5"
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
          <label htmlFor="reset-password" className="text-sm font-medium">
            Mật khẩu mới
            <span aria-hidden="true" className="ml-1 text-destructive">
              *
            </span>
          </label>

          <PasswordInput
            {...register("password")}
            id="reset-password"
            autoComplete="new-password"
            placeholder="Nhập mật khẩu mới"
            readOnly={submitting}
            aria-required="true"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "reset-password-error" : undefined
            }
            className="h-12"
          />

          {errors.password?.message && (
            <p
              id="reset-password-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.password.message}
            </p>
          )}

          <PasswordStrength password={password} />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="reset-confirm-password"
            className="text-sm font-medium"
          >
            Xác nhận mật khẩu mới
            <span aria-hidden="true" className="ml-1 text-destructive">
              *
            </span>
          </label>

          <PasswordInput
            {...register("confirmPassword")}
            id="reset-confirm-password"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu mới"
            readOnly={submitting}
            aria-required="true"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword
                ? "reset-confirm-password-error"
                : undefined
            }
            className="h-12"
          />

          {errors.confirmPassword?.message && (
            <p
              id="reset-confirm-password-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.confirmPassword.message}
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
              Đang đặt lại mật khẩu...
            </>
          ) : remainingSeconds > 0 ? (
            `Thử lại sau ${remainingSeconds}s`
          ) : (
            <>
              Đặt lại mật khẩu
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <div className="text-center">
          <Link
            to={paths.auth.login}
            className="inline-flex items-center
              gap-2 text-sm font-medium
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
