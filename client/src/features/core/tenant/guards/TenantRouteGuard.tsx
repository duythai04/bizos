import { useEffect, useState } from "react";

import { Link, Navigate, Outlet, useParams } from "react-router-dom";

import { LoaderCircle, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

import { useAuthState, useAuthStatus } from "../../auth/hooks/useAuthState";

import { useTenantState, useTenantActions } from "../hooks/useTenantState";

import {
  getTenantIdentity,
  isSameTenantIdentity,
} from "../utils/tenant-identity";

import { tenantPublicIdSchema } from "../schemas/tenant.schemas";

function TenantRouteLoading() {
  return (
    <div
      role="status"
      className="flex min-h-dvh items-center
        justify-center gap-3 bg-background
        text-muted-foreground"
    >
      <LoaderCircle
        className="size-6 animate-spin text-primary"
        aria-hidden="true"
      />
      Đang kiểm tra doanh nghiệp...
    </div>
  );
}

interface TenantRouteContentProps {
  tenantId: string;
}

function TenantRouteContent({ tenantId }: TenantRouteContentProps) {
  const authStatus = useAuthStatus();

  const state = useTenantState();

  const { loadTenants, selectTenant } = useTenantActions();

  const [verification, setVerification] = useState<"idle" | "ready" | "error">(
    "idle",
  );

  const tenant = state.tenants.find(
    (item) => item.publicId === tenantId && item.status === "ACTIVE",
  );

  useEffect(() => {
    if (authStatus !== "authenticated" || verification !== "idle") {
      return;
    }

    let cancelled = false;

    void loadTenants().then((result) => {
      if (cancelled) {
        return;
      }

      setVerification(result === "loaded" ? "ready" : "error");
    });

    return () => {
      cancelled = true;
    };
  }, [authStatus, verification, loadTenants]);

  useEffect(() => {
    if (
      verification === "ready" &&
      state.status === "success" &&
      authStatus === "authenticated" &&
      tenant &&
      state.activeTenantId !== tenantId
    ) {
      selectTenant(tenantId);
    }
  }, [
    verification,
    state.status,
    state.activeTenantId,
    authStatus,
    tenant,
    tenantId,
    selectTenant,
  ]);

  if (verification === "error" || state.status === "error") {
    return (
      <main
        className="flex min-h-dvh items-center
          justify-center bg-muted/30 p-6"
      >
        <div
          role="alert"
          className="w-full max-w-md space-y-5
            rounded-2xl border bg-background
            p-8 text-center"
        >
          <ShieldAlert
            className="mx-auto size-10 text-muted-foreground"
            aria-hidden="true"
          />

          <h1 className="text-xl font-semibold">Không thể tải doanh nghiệp</h1>

          <p className="text-sm text-muted-foreground">
            Vui lòng thử lại hoặc quay về danh sách doanh nghiệp.
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <Button
              disabled={authStatus !== "authenticated"}
              onClick={() => {
                if (verification === "idle") {
                  void loadTenants().then((result) => {
                    setVerification(result === "loaded" ? "ready" : "error");
                  });
                } else {
                  setVerification("idle");
                }
              }}
            >
              Thử lại
            </Button>

            <Button asChild variant="outline">
              <Link to={paths.tenant.root}>Quay lại danh sách</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (verification === "idle" || state.status !== "success") {
    return <TenantRouteLoading />;
  }

  if (!tenant) {
    return <Navigate to={paths.error.notFound} replace />;
  }

  if (state.activeTenantId !== tenantId) {
    return <TenantRouteLoading />;
  }

  return <Outlet />;
}

export function TenantRouteGuard() {
  const { tenantId } = useParams();

  const auth = useAuthState();

  const state = useTenantState();

  const identity = getTenantIdentity(auth);

  const parsedId = tenantPublicIdSchema.safeParse(tenantId);

  if (!parsedId.success) {
    return <Navigate to={paths.error.notFound} replace />;
  }

  if (!identity || !isSameTenantIdentity(identity, state.identity)) {
    return <TenantRouteLoading />;
  }

  return (
    <TenantRouteContent
      key={`${identity.userPublicId}:${identity.sessionPublicId}:${parsedId.data}`}
      tenantId={parsedId.data.toLowerCase()}
    />
  );
}
