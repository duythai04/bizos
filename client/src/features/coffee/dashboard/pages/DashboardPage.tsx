import { Link } from "react-router-dom";

import {
  Coffee,
  LoaderCircle,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import { paths } from "@/routes/paths";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { useLogout } from "@/features/core/auth/hooks/useLogout";

export function DashboardPage() {
  const authState = useAuthState();

  const { logout, isLoggingOut, errorMessage } = useLogout();

  const user = authState.session?.response.user;

  const loggingOut = isLoggingOut || authState.status === "logging-out";

  const refreshing = authState.status === "refreshing";

  const busy = loggingOut || refreshing;

  return (
    <main
      className="flex min-h-screen
        items-center justify-center
        bg-muted/40 p-6"
    >
      <div
        className="w-full max-w-lg
          space-y-6 text-center"
      >
        <div
          className="mx-auto flex size-20
            items-center justify-center
            rounded-2xl bg-primary
            text-primary-foreground"
        >
          <Coffee className="size-10" aria-hidden="true" />
        </div>

        <Badge variant="secondary">Development</Badge>

        {loggingOut ? (
          <Button variant="outline" className="h-11 w-full gap-2" disabled>
            <UserRound className="size-4" aria-hidden="true" />
            Quản lý tài khoản
          </Button>
        ) : (
          <Button asChild variant="outline" className="h-11 w-full gap-2">
            <Link to={paths.account.profile}>
              <UserRound className="size-4" aria-hidden="true" />
              Quản lý tài khoản
            </Link>
          </Button>
        )}

        <div className="space-y-3">
          <h1 className="text-4xl font-bold">BizCoffee Dashboard</h1>

          <p className="text-muted-foreground">
            Hệ thống quản lý quán cà phê thông minh
          </p>
        </div>

        {user && (
          <div
            className="space-y-2 rounded-2xl
              border bg-background p-6"
          >
            <h2 className="text-xl font-semibold">Xin chào, {user.fullName}</h2>

            <p
              className="break-all text-sm
                text-muted-foreground"
            >
              {user.email}
            </p>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border
              border-red-200 bg-red-50
              p-4 text-sm text-red-800"
          >
            {errorMessage}
          </div>
        )}

        <div className="space-y-3">
          {loggingOut ? (
            <Button variant="outline" className="h-11 w-full gap-2" disabled>
              <ShieldCheck className="size-4" aria-hidden="true" />
              Quản lý phiên đăng nhập
            </Button>
          ) : (
            <Button asChild variant="outline" className="h-11 w-full gap-2">
              <Link to={paths.account.sessions}>
                <ShieldCheck className="size-4" aria-hidden="true" />
                Quản lý phiên đăng nhập
              </Link>
            </Button>
          )}

          <div
            className="flex flex-col gap-3
              sm:flex-row sm:justify-center"
          >
            {loggingOut ? (
              <Button disabled>Quay về trang chủ</Button>
            ) : (
              <Button asChild>
                <Link to={paths.home}>Quay về trang chủ</Link>
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              className="gap-2"
              disabled={busy || !authState.session}
              onClick={() => void logout()}
            >
              {busy ? (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <LogOut className="size-4" aria-hidden="true" />
              )}

              {loggingOut
                ? "Đang đăng xuất..."
                : refreshing
                  ? "Đang làm mới phiên..."
                  : "Đăng xuất"}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
