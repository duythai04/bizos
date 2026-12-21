import { Link } from "react-router-dom";

import { Coffee, LoaderCircle, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { useLogout } from "@/features/core/auth/hooks/useLogout";

import { paths } from "@/routes/paths";

export function DashboardPage() {
  const authState = useAuthState();

  const session = authState.session;

  const { logout, isLoggingOut, errorMessage } = useLogout();

  const loggingOut = isLoggingOut || authState.status === "logging-out";

  const refreshing = authState.status === "refreshing";

  const busy = loggingOut || refreshing;

  return (
    <main
      className="flex min-h-screen items-center
        justify-center bg-muted/40 p-6"
    >
      <div className="w-full max-w-lg space-y-6 text-center">
        <div
          className="mx-auto flex size-20 items-center
            justify-center rounded-2xl bg-primary
            text-primary-foreground"
        >
          <Coffee className="size-10" aria-hidden="true" />
        </div>

        <Badge variant="secondary">Development</Badge>

        <h1 className="text-4xl font-bold">BizCoffee Dashboard</h1>

        <p className="text-muted-foreground">
          Hệ thống quản lý quán cà phê thông minh
        </p>

        {session && (
          <div className="space-y-1">
            <p className="font-semibold">
              Xin chào, {session.response.user.fullName}
            </p>

            <p className="break-all text-sm text-muted-foreground">
              {session.response.user.email}
            </p>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-200
              bg-red-50 p-4 text-sm text-red-800"
          >
            {errorMessage}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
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
            disabled={busy || !session}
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
    </main>
  );
}
