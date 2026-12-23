import { Building2, ShieldCheck, CheckCircle2 } from "lucide-react";

import { useActiveTenant } from "../hooks/useTenantState";

import { TENANT_ROLE_LABELS } from "../utils/tenant-role";

export function TenantOverviewPage() {
  const tenant = useActiveTenant();

  if (!tenant) {
    return null;
  }

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1
          className="text-3xl font-bold
            tracking-tight sm:text-4xl"
        >
          Tổng quan doanh nghiệp
        </h1>

        <p className="text-muted-foreground">
          Không gian quản lý của {tenant.name}.
        </p>
      </section>

      <section
        aria-label="Thông tin doanh nghiệp"
        className="grid gap-5 md:grid-cols-3"
      >
        <article
          className="space-y-4 rounded-2xl
            border bg-background p-6"
        >
          <div
            className="flex size-12 items-center
              justify-center rounded-xl
              bg-primary/10 text-primary"
          >
            <Building2 className="size-6" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Tên doanh nghiệp</p>

            <h2 className="break-words text-xl font-semibold">{tenant.name}</h2>
          </div>
        </article>

        <article
          className="space-y-4 rounded-2xl
            border bg-background p-6"
        >
          <div
            className="flex size-12 items-center
              justify-center rounded-xl
              bg-primary/10 text-primary"
          >
            <ShieldCheck className="size-6" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Vai trò của bạn</p>

            <h2 className="text-xl font-semibold">
              {TENANT_ROLE_LABELS[tenant.role]}
            </h2>
          </div>
        </article>

        <article
          className="space-y-4 rounded-2xl
            border bg-background p-6"
        >
          <div
            className="flex size-12 items-center
              justify-center rounded-xl
              bg-emerald-50 text-emerald-700"
          >
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Trạng thái</p>

            <h2 className="text-xl font-semibold text-emerald-700">
              Đang hoạt động
            </h2>
          </div>
        </article>
      </section>
    </div>
  );
}
