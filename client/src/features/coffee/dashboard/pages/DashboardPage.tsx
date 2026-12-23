import { Link } from "react-router-dom";

import { Building2, Coffee, ShieldCheck, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import { paths } from "@/routes/paths";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { UserAccountMenu } from "@/features/core/account/components/UserAccountMenu";

export function DashboardPage() {
  const authState = useAuthState();

  const user = authState.session?.response.user;

  const loggingOut = authState.status === "logging-out";

  return (
    <div className="flex min-h-dvh flex-col bg-muted/40">
      <header className="border-b bg-background">
        <div
          className="mx-auto flex max-w-7xl
            flex-wrap items-start justify-between
            gap-4 px-4 py-4 sm:px-6 lg:px-8"
        >
          <div className="flex h-12 items-center gap-3">
            <div
              className="flex size-10 items-center
                justify-center rounded-xl bg-primary
                text-primary-foreground"
            >
              <Coffee className="size-5" aria-hidden="true" />
            </div>

            <span className="text-lg font-semibold">BizCoffee</span>
          </div>

          <UserAccountMenu />
        </div>
      </header>

      <main
        className="flex flex-1 items-center
          justify-center p-6"
      >
        <div className="w-full max-w-lg space-y-6 text-center">
          <Badge variant="secondary">Development</Badge>

          <div className="space-y-3">
            <h1 className="text-3xl font-bold sm:text-4xl">
              BizCoffee Dashboard
            </h1>

            <p className="text-muted-foreground">
              Hệ thống quản lý quán cà phê thông minh
            </p>
          </div>

          {user && (
            <div
              className="space-y-2 rounded-2xl
                border bg-background p-6"
            >
              <h2 className="break-words text-xl font-semibold">
                Xin chào, {user.fullName}
              </h2>

              <p className="break-all text-sm text-muted-foreground">
                {user.email}
              </p>
            </div>
          )}

          <div className="space-y-3">
            {loggingOut ? (
              <Button type="button" className="h-11 w-full gap-2" disabled>
                <Building2 className="size-4" aria-hidden="true" />
                Quản lý doanh nghiệp
              </Button>
            ) : (
              <Button asChild className="h-11 w-full gap-2">
                <Link to={paths.tenant.root}>
                  <Building2 className="size-4" aria-hidden="true" />
                  Quản lý doanh nghiệp
                </Link>
              </Button>
            )}

            {loggingOut ? (
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full gap-2"
                disabled
              >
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

            {loggingOut ? (
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full gap-2"
                disabled
              >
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

            {loggingOut ? (
              <Button type="button" disabled>
                Quay về trang chủ
              </Button>
            ) : (
              <Button asChild>
                <Link to={paths.home}>Quay về trang chủ</Link>
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
