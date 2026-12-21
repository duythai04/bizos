import { LoaderCircle, CircleAlert, RefreshCw } from "lucide-react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { paths } from "../paths";

import type { LoginRedirectState } from "./auth-redirect";

export function AuthRouteLoading() {
  return (
    <div
      role="status"
      className="flex min-h-dvh flex-col
        items-center justify-center gap-4
        bg-background"
    >
      <LoaderCircle
        className="size-8 animate-spin text-primary"
        aria-hidden="true"
      />

      <p className="text-sm text-muted-foreground">
        Đang kiểm tra phiên đăng nhập...
      </p>
    </div>
  );
}

interface AuthRouteUnavailableProps {
  loginState: LoginRedirectState;
  onRetry: () => void;
}

export function AuthRouteUnavailable({
  loginState,
  onRetry,
}: AuthRouteUnavailableProps) {
  return (
    <main
      className="flex min-h-dvh items-center
        justify-center bg-background p-6"
    >
      <div className="w-full max-w-md space-y-6 text-center">
        <div
          className="mx-auto flex size-16 items-center
            justify-center rounded-2xl
            bg-amber-100 text-amber-700"
        >
          <CircleAlert className="size-8" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-bold tracking-tight">
            Không thể xác minh phiên đăng nhập
          </h1>

          <p
            role="alert"
            className="text-sm leading-relaxed
              text-muted-foreground"
          >
            Vui lòng kiểm tra kết nối hoặc thử lại.
          </p>
        </div>

        <Button type="button" className="w-full gap-2" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Thử lại
        </Button>

        <Button asChild variant="outline" className="w-full">
          <Link to={paths.auth.login} state={loginState} replace>
            Đi đến đăng nhập
          </Link>
        </Button>
      </div>
    </main>
  );
}
