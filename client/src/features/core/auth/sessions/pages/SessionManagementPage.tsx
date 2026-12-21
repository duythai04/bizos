import { ArrowLeft, UserRound } from "lucide-react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

import { useAuthState } from "../../hooks/useAuthState";

import { SessionRevocationPanel } from "../components/SessionRevocationPanel";

import { LogoutAllDevices } from "../components/LogoutAllDevices";

export function SessionManagementPage() {
  const authState = useAuthState();

  const user = authState.session?.response.user;

  const loggingOut = authState.status === "logging-out";

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-dvh bg-muted/40">
      <div
        className="mx-auto max-w-5xl
          space-y-8 px-4 py-8
          sm:px-6 sm:py-10"
      >
        <header className="space-y-5">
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
            <h1
              className="text-3xl font-bold
                tracking-tight sm:text-4xl"
            >
              Quản lý phiên đăng nhập
            </h1>

            <p
              className="max-w-2xl text-sm
                leading-relaxed text-muted-foreground
                sm:text-base"
            >
              Kiểm tra các thiết bị đang truy cập tài khoản và đăng xuất những
              thiết bị bạn không còn sử dụng.
            </p>
          </div>
        </header>

        <section
          aria-label="Thông tin tài khoản"
          className="flex items-center gap-4
            rounded-2xl border bg-card p-5"
        >
          <div
            className="flex size-14 shrink-0
              items-center justify-center rounded-full
              bg-primary/10 text-primary"
          >
            <UserRound className="size-7" aria-hidden="true" />
          </div>

          <div className="min-w-0 space-y-1">
            <h2 className="break-words font-semibold">{user.fullName}</h2>

            <p
              className="break-all text-sm
                text-muted-foreground"
            >
              {user.email}
            </p>
          </div>
        </section>

        <SessionRevocationPanel actionsDisabled={loggingOut} />

        <LogoutAllDevices />
      </div>
    </main>
  );
}
