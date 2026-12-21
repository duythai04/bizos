import { ArrowLeft, UserRound } from "lucide-react";

import { Link, Outlet } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { AccountNavigation } from "../components/AccountNavigation";

export function AccountLayout() {
  const authState = useAuthState();

  const user = authState.session?.response.user;

  const loggingOut = authState.status === "logging-out";

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-dvh bg-muted/40">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <header className="space-y-4">
          {loggingOut ? (
            <Button variant="ghost" className="gap-2" disabled>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Quay lại Dashboard
            </Button>
          ) : (
            <Button asChild variant="ghost" className="gap-2">
              <Link to={paths.coffee.dashboard}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Quay lại Dashboard
              </Link>
            </Button>
          )}

          <div className="space-y-2">
            <p className="text-3xl font-bold tracking-tight sm:text-4xl">
              Tài khoản BizOS
            </p>

            <p className="text-sm text-muted-foreground">
              Quản lý thông tin cá nhân và bảo mật tài khoản của bạn.
            </p>
          </div>
        </header>

        <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
          <aside className="space-y-4 lg:sticky lg:top-6">
            <section
              aria-label="Tài khoản đang đăng nhập"
              className="flex items-center gap-3 rounded-xl border bg-card p-4"
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UserRound className="size-6" aria-hidden="true" />
              </div>

              <div className="min-w-0 space-y-1">
                <p className="break-words text-sm font-semibold">
                  {user.fullName}
                </p>

                <p className="break-all text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </section>

            <div className="rounded-xl border bg-card p-2">
              <AccountNavigation disabled={loggingOut} />
            </div>
          </aside>

          <div className="min-w-0 space-y-6">
            {loggingOut && (
              <div
                role="status"
                className="rounded-lg border bg-card px-4 py-3 text-sm text-muted-foreground"
              >
                Đang đăng xuất...
              </div>
            )}

            <Outlet />
          </div>
        </div>
      </div>
    </main>
  );
}
