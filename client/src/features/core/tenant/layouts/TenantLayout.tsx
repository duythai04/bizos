import { Link, NavLink, Outlet } from "react-router-dom";

import {
  ArrowLeftRight,
  Building2,
  LayoutDashboard,
  LoaderCircle,
  UsersRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

import { UserAccountMenu } from "../../account/components/UserAccountMenu";

import { useActiveTenant } from "../hooks/useTenantState";

import { canManageTenantMembers } from "../utils/tenant-permissions";

import { TENANT_ROLE_LABELS } from "../utils/tenant-role";

export function TenantLayout() {
  const tenant = useActiveTenant();

  if (!tenant) {
    return (
      <div
        role="status"
        className="flex min-h-dvh items-center
          justify-center gap-3"
      >
        <LoaderCircle
          className="size-5 animate-spin text-primary"
          aria-hidden="true"
        />
        Đang tải không gian làm việc...
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-muted/30">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div
          className="mx-auto flex min-h-16 max-w-screen-2xl
            flex-wrap items-center justify-between gap-4
            px-5 py-3 lg:px-8"
        >
          <Link to={paths.tenant.root} className="flex items-center gap-3">
            <div
              className="flex size-10 items-center
                justify-center rounded-xl bg-primary
                text-primary-foreground"
            >
              <Building2 className="size-5" aria-hidden="true" />
            </div>

            <span className="text-xl font-bold">BizOS</span>
          </Link>

          <UserAccountMenu />
        </div>
      </header>

      <div
        className="mx-auto grid min-h-[calc(100dvh-65px)]
          max-w-screen-2xl lg:grid-cols-[260px_minmax(0,1fr)]"
      >
        <aside
          className="space-y-6 border-b bg-background
            p-5 lg:border-b-0 lg:border-r"
        >
          <section
            aria-label="Doanh nghiệp hiện tại"
            className="space-y-4 rounded-xl border p-4"
          >
            <div className="flex items-center gap-3">
              <div
                className="flex size-11 shrink-0
                  items-center justify-center rounded-xl
                  bg-primary/10 text-primary"
              >
                <Building2 className="size-5" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <p className="break-words font-semibold">{tenant.name}</p>

                <p className="text-xs text-muted-foreground">
                  {TENANT_ROLE_LABELS[tenant.role]}
                </p>
              </div>
            </div>

            <Button asChild variant="outline" className="w-full gap-2">
              <Link to={paths.tenant.root}>
                <ArrowLeftRight className="size-4" aria-hidden="true" />
                Đổi doanh nghiệp
              </Link>
            </Button>
          </section>

          <nav aria-label="Điều hướng doanh nghiệp" className="space-y-1">
            <NavLink
              end
              to={paths.tenant.overview(tenant.publicId)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg
                  px-3 py-3 text-sm font-medium
                  transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  }`
              }
            >
              <LayoutDashboard className="size-5" aria-hidden="true" />
              Tổng quan
            </NavLink>

            {canManageTenantMembers(tenant.role) && (
              <NavLink
                end
                to={paths.tenant.members(tenant.publicId)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg
                    px-3 py-3 text-sm font-medium
                    transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted"
                    }`
                }
              >
                <UsersRound className="size-5" aria-hidden="true" />
                Thành viên
              </NavLink>
            )}
          </nav>
        </aside>

        <main
          className="min-w-0 p-5
            sm:p-8 lg:p-10"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
