import { useEffect, useRef, useState } from "react";

import { Link } from "react-router-dom";

import {
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  LogOut,
  RefreshCw,
} from "lucide-react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { paths } from "@/routes/paths";

import { AuthLayout } from "../layouts/AuthLayout";

import { PasswordInput } from "../components/PasswordInput";

import { PasswordChangeLoginNotice } from "../components/PasswordChangeLoginNotice";

import { authApi } from "../api/auth.api";

import {
  loginSchema,
  type LoginFormInput,
  type LoginFormValues,
} from "../schemas";

import { authStore } from "../stores/auth.store";

import { bootstrapAuth } from "../services/auth-bootstrap.service";

import {
  useAuthSession,
  useAuthState,
  useIsRefreshing,
} from "../hooks/useAuthState";

import { useLogout } from "../hooks/useLogout";

import { getLoginError, type LoginError } from "../utils/login-error";

export function LoginPage() {
  const session = useAuthSession();

  const authState = useAuthState();

  const anonymousReason =
    authState.status === "anonymous" ? authState.reason : null;

  const {
    logout,
    isLoggingOut,
    errorMessage: logoutError,
    clearError: clearLogoutError,
  } = useLogout();

  const pendingRequest = useRef<AbortController | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const [failure, setFailure] = useState<LoginError | null>(null);

  const [retryAt, setRetryAt] = useState(0);

  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const isRefreshing = useIsRefreshing();

  const form = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: "",

      password: "",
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
    if (retryAt <= 0) {
      return;
    }

    const timer = setInterval(() => {
      const remaining = Math.max(
        0,

        Math.ceil((retryAt - Date.now()) / 1000),
      );

      setRemainingSeconds(remaining);

      if (remaining === 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [retryAt]);

  function onRetryAuthentication() {
    if (
      authState.status !== "unavailable" ||
      pendingRequest.current ||
      submitting ||
      isLoggingOut
    ) {
      return;
    }

    void bootstrapAuth();
  }

  async function onSubmit(values: LoginFormValues) {
    if (pendingRequest.current || isLoggingOut || Date.now() < retryAt) {
      return;
    }

    const controller = new AbortController();

    pendingRequest.current = controller;

    setSubmitting(true);

    setFailure(null);

    clearLogoutError();

    try {
      const response = await authApi.login(
        values,

        {
          signal: controller.signal,
        },
      );

      if (controller.signal.aborted) {
        return;
      }

      authStore.setAuthenticated(response);

      form.reset();

      setRetryAt(0);

      setRemainingSeconds(0);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      const loginError = getLoginError(error);

      setFailure(loginError);

      if (loginError.retryAfterSeconds > 0) {
        setRemainingSeconds(loginError.retryAfterSeconds);

        setRetryAt(Date.now() + loginError.retryAfterSeconds * 1000);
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

  if (session) {
    return (
      <AuthLayout
        title="Đăng nhập thành công"
        description="Chào mừng bạn trở lại BizOS."
      >
        <div className="space-y-6">
          <div
            className="flex size-16 items-center
              justify-center rounded-2xl
              bg-emerald-100 text-emerald-700"
          >
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-semibold">
              Xin chào, {session.response.user.fullName}
            </h2>

            <p
              className="break-all text-sm
                text-muted-foreground"
            >
              {session.response.user.email}
            </p>
          </div>

          {logoutError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200
                bg-red-50 p-4 text-sm text-red-800"
            >
              {logoutError}
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            className="h-12 w-full gap-2"
            disabled={submitting || isLoggingOut || isRefreshing}
            onClick={() => void logout()}
          >
            {isLoggingOut || isRefreshing ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}

            {isLoggingOut
              ? "Đang đăng xuất..."
              : isRefreshing
                ? "Đang làm mới phiên..."
                : "Đăng xuất"}
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Đăng nhập"
      description="Đăng nhập để tiếp tục sử dụng BizOS."
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        aria-busy={submitting || isLoggingOut}
      >
        <PasswordChangeLoginNotice reason={anonymousReason} />

        {authState.status === "unavailable" && (
          <section
            aria-label="Khôi phục phiên đăng nhập"
            className="space-y-3 rounded-xl border
              border-amber-200 bg-amber-50
              p-4 text-sm text-amber-900"
          >
            <p className="leading-relaxed">
              Bạn có thể thử khôi phục phiên đăng nhập trước đó hoặc đăng nhập
              lại bằng tài khoản BizOS.
            </p>

            <Button
              type="button"
              variant="outline"
              disabled={submitting || isLoggingOut}
              onClick={onRetryAuthentication}
              className="w-full gap-2"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Thử khôi phục phiên
            </Button>
          </section>
        )}

        {failure && (
          <div
            role="alert"
            className="space-y-3 rounded-xl border
              border-red-200 bg-red-50 p-4
              text-sm text-red-800"
          >
            <p>{failure.message}</p>

            {failure.emailUnverified && (
              <Link
                to={paths.auth.resendVerification}
                className="font-semibold underline"
              >
                Gửi lại email xác thực
              </Link>
            )}
          </div>
        )}

        {!failure && logoutError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200
              bg-red-50 p-4 text-sm text-red-800"
          >
            {logoutError}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="login-email" className="text-sm font-medium">
            Địa chỉ email
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          </label>

          <Input
            {...register("email")}
            id="login-email"
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            maxLength={254}
            readOnly={submitting || isLoggingOut}
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className="h-12"
          />

          {errors.email?.message && (
            <p
              id="login-email-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-sm font-medium">
              Mật khẩu
              <span className="ml-1 text-destructive" aria-hidden="true">
                *
              </span>
            </label>

            <Link
              to={paths.auth.forgotPassword}
              className="text-sm font-medium
                text-primary hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>

          <PasswordInput
            {...register("password")}
            id="login-password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            readOnly={submitting || isLoggingOut}
            aria-required="true"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            className="h-12"
          />

          {errors.password?.message && (
            <p
              id="login-password-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={submitting || isLoggingOut || remainingSeconds > 0}
          className="h-12 w-full gap-2"
        >
          {submitting || isLoggingOut ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />

              {isLoggingOut ? "Đang đăng xuất..." : "Đang đăng nhập..."}
            </>
          ) : remainingSeconds > 0 ? (
            `Thử lại sau ${remainingSeconds}s`
          ) : (
            <>
              Đăng nhập
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <div className="space-y-3 text-center">
          <p className="text-sm text-muted-foreground">
            Chưa có tài khoản?{" "}
            <Link
              to={paths.auth.register}
              className="font-semibold
                text-primary hover:underline"
            >
              Đăng ký ngay
            </Link>
          </p>

          <Link
            to={paths.auth.resendVerification}
            className="inline-flex text-sm
              font-medium text-primary hover:underline"
          >
            Gửi lại email xác thực
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
