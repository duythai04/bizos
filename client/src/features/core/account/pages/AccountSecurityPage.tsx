import { ArrowRight, LockKeyhole, Monitor, ShieldCheck } from "lucide-react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

export function AccountSecurityPage() {
  const authState = useAuthState();

  const user = authState.session?.response.user;

  const loggingOut = authState.status === "logging-out";

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Bảo mật tài khoản
        </h1>

        <p className="text-sm text-muted-foreground">
          Quản lý các thiết lập bảo mật của tài khoản BizOS.
        </p>
      </header>

      <section className="flex items-start gap-4 rounded-xl border bg-card p-5">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck className="size-6" aria-hidden="true" />
        </div>

        <div className="min-w-0 space-y-2">
          <h2 className="font-semibold">Xác thực email</h2>

          <p className="break-all text-sm text-muted-foreground">
            {user.email}
          </p>

          <p
            className={
              user.emailVerified
                ? "text-sm font-medium text-emerald-700"
                : "text-sm font-medium text-amber-700"
            }
          >
            {user.emailVerified
              ? "Email đã được xác thực"
              : "Email chưa được xác thực"}
          </p>
        </div>
      </section>

      <section className="flex items-start gap-4 rounded-xl border bg-card p-5">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted">
          <LockKeyhole className="size-6" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="font-semibold">Mật khẩu</h2>

          <p className="text-sm text-muted-foreground">
            Chức năng đổi mật khẩu chưa được hỗ trợ.
          </p>
        </div>
      </section>

      <section className="flex items-start gap-4 rounded-xl border bg-card p-5">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Monitor className="size-6" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <h2 className="font-semibold">Thiết bị đăng nhập</h2>

          <p className="text-sm leading-relaxed text-muted-foreground">
            Kiểm tra và quản lý các thiết bị đang truy cập tài khoản.
          </p>

          {loggingOut ? (
            <Button variant="outline" disabled>
              Quản lý phiên đăng nhập
            </Button>
          ) : (
            <Button asChild variant="outline" className="gap-2">
              <Link to={paths.account.sessions}>
                Quản lý phiên đăng nhập
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
