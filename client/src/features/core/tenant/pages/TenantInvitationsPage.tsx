import { useCallback } from "react";

import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Building2,
  LoaderCircle,
  Mail,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { paths } from "@/routes/paths";

import { useAuthState } from "../../auth/hooks/useAuthState";

import { tenantApi } from "../api";

import { tenantStore } from "../stores/tenant.store";

import { useTenantResource } from "../hooks/useTenantResource";

import { getTenantIdentity } from "../utils/tenant-identity";

import { TENANT_ROLE_LABELS } from "../utils/tenant-role";

import type { TenantInvitationResponse } from "../types/tenant.types";

function InvitationsContent() {
  const readInvitations = useCallback(
    (accessToken: string, signal: AbortSignal) =>
      tenantApi.getMyInvitations(accessToken, { signal }),

    [],
  );

  const { state, reload, mutate, busy, mutationError, notice } =
    useTenantResource(readInvitations);

  function handleAccept(invitation: TenantInvitationResponse) {
    if (busy) {
      return;
    }

    void mutate(
      (accessToken, signal) =>
        tenantApi.acceptInvitation(
          invitation.publicId,

          accessToken,

          { signal },
        ),

      `Bạn đã tham gia "${invitation.tenantName}".`,

      () => {
        tenantStore.invalidateTenants();
      },
    );
  }

  function handleDecline(invitation: TenantInvitationResponse) {
    if (
      busy ||
      !window.confirm(`Từ chối lời mời từ "${invitation.tenantName}"?`)
    ) {
      return;
    }

    void mutate(
      (accessToken, signal) =>
        tenantApi.declineInvitation(
          invitation.publicId,

          accessToken,

          { signal },
        ),

      "Đã từ chối lời mời.",
    );
  }

  return (
    <main className="min-h-dvh bg-muted/30">
      <div className="mx-auto max-w-4xl space-y-8 px-5 py-10">
        <Button asChild variant="ghost">
          <Link to={paths.tenant.root}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Danh sách doanh nghiệp
          </Link>
        </Button>

        <section
          className="flex flex-wrap items-center
            justify-between gap-4"
        >
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Lời mời tham gia</h1>

            <p className="text-muted-foreground">
              Xem và xử lý lời mời tham gia doanh nghiệp.
            </p>
          </div>

          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void reload()}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Tải lại
          </Button>
        </section>

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200
              bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            {notice}
          </div>
        )}

        {mutationError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200
              bg-red-50 p-4 text-sm text-red-800"
          >
            {mutationError}
          </div>
        )}

        {(state.status === "idle" || state.status === "loading") && (
          <div
            role="status"
            className="flex items-center justify-center
                gap-3 rounded-2xl border bg-background p-12"
          >
            <LoaderCircle
              className="size-5 animate-spin text-primary"
              aria-hidden="true"
            />
            Đang tải lời mời...
          </div>
        )}

        {state.status === "error" && (
          <div
            role="alert"
            className="space-y-4 rounded-2xl
              border bg-background p-6"
          >
            <p>{state.errorMessage}</p>

            <Button
              variant="outline"
              disabled={busy}
              onClick={() => void reload()}
            >
              Thử lại
            </Button>
          </div>
        )}

        {state.status === "success" && state.data?.length === 0 && (
          <div
            className="flex flex-col items-center
                gap-4 rounded-2xl border border-dashed
                bg-background p-12 text-center"
          >
            <Mail
              className="size-10 text-muted-foreground"
              aria-hidden="true"
            />

            <h2 className="font-semibold">Bạn chưa có lời mời nào</h2>
          </div>
        )}

        {state.status === "success" &&
          state.data?.map((invitation) => (
            <article
              key={invitation.publicId}
              className="flex flex-col gap-5
                rounded-2xl border bg-background
                p-6 sm:flex-row sm:items-center
                sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <div
                  className="flex size-12 shrink-0
                    items-center justify-center rounded-xl
                    bg-primary/10 text-primary"
                >
                  <Building2 className="size-6" aria-hidden="true" />
                </div>

                <div className="min-w-0 space-y-2">
                  <h2 className="break-words font-semibold">
                    {invitation.tenantName}
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    {TENANT_ROLE_LABELS[invitation.role]}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Hết hạn:{" "}
                    {new Date(invitation.expiresAt).toLocaleString("vi-VN")}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => handleDecline(invitation)}
                >
                  Từ chối
                </Button>

                <Button
                  disabled={busy}
                  onClick={() => handleAccept(invitation)}
                >
                  Chấp nhận
                </Button>
              </div>
            </article>
          ))}
      </div>
    </main>
  );
}

export function TenantInvitationsPage() {
  const auth = useAuthState();

  const identity = getTenantIdentity(auth);

  if (!identity) {
    return null;
  }

  return (
    <InvitationsContent
      key={`${identity.userPublicId}:${identity.sessionPublicId}`}
    />
  );
}
