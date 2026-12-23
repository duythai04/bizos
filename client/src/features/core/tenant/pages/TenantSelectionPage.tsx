import { useEffect, useRef, useState } from "react";

import type { FormEvent } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  Building2,
  CheckCircle2,
  LoaderCircle,
  Plus,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { paths } from "@/routes/paths";

import { ApiError } from "@/lib/http/api-error";

import { useAuthState, useAuthStatus } from "../../auth/hooks/useAuthState";

import { authStore } from "../../auth/stores/auth.store";

import { tenantApi } from "../api";

import {
  useTenantState,
  useTenantActions,
  useActiveTenant,
} from "../hooks/useTenantState";

import { tenantNameRequestSchema } from "../schemas/tenant.schemas";

import {
  getTenantIdentity,
  isSameTenantIdentity,
} from "../utils/tenant-identity";

import { TENANT_ROLE_LABELS as roleLabels } from "../utils/tenant-role";

function getCreateError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) {
      return "Bạn không có quyền thực hiện thao tác này.";
    }

    if (error.status === 429) {
      return "Bạn thao tác quá nhanh. Vui lòng thử lại sau.";
    }

    if (error.status === 401) {
      return "Phiên đăng nhập không còn hợp lệ.";
    }
  }

  return "Không thể tạo doanh nghiệp. Hãy tải lại danh sách trước khi thử lại.";
}

function TenantSelectionContent() {
  const navigate = useNavigate();

  const authStatus = useAuthStatus();

  const state = useTenantState();

  const activeTenant = useActiveTenant();

  const { loadTenants, selectTenant } = useTenantActions();

  const pendingRequest = useRef<AbortController | null>(null);

  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");

  const [creating, setCreating] = useState(false);

  const [createError, setCreateError] = useState<string | null>(null);

  const [notice, setNotice] = useState<string | null>(null);

  const loading = state.status === "loading";

  const authenticated = authStatus === "authenticated";

  const busy = loading || creating || !authenticated;

  useEffect(() => {
    if (authStatus === "authenticated" && state.status === "idle") {
      void loadTenants();
    }
  }, [authStatus, state.status, loadTenants]);

  useEffect(() => {
    return () => {
      pendingRequest.current?.abort();

      pendingRequest.current = null;
    };
  }, []);

  async function handleCreateTenant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pendingRequest.current || busy || state.status !== "success") {
      return;
    }

    const authState = authStore.getState();

    const identity = getTenantIdentity(authState);

    const accessToken = authStore.getAccessToken();

    if (authState.status !== "authenticated" || !identity || !accessToken) {
      return;
    }

    const result = tenantNameRequestSchema.safeParse({
      name,
    });

    if (!result.success) {
      setCreateError(
        result.error.issues[0]?.message ?? "Tên doanh nghiệp không hợp lệ.",
      );

      return;
    }

    const controller = new AbortController();

    pendingRequest.current = controller;

    function isCurrentRequest(): boolean {
      return (
        pendingRequest.current === controller &&
        !controller.signal.aborted &&
        isSameTenantIdentity(
          identity,

          getTenantIdentity(authStore.getState()),
        )
      );
    }

    setCreating(true);

    setCreateError(null);

    setNotice(null);

    try {
      const tenant = await tenantApi.createTenant(
        result.data,

        accessToken,

        {
          signal: controller.signal,
        },
      );

      if (!isCurrentRequest()) {
        return;
      }

      setName("");

      setShowForm(false);

      setNotice(`Đã tạo doanh nghiệp "${tenant.name}".`);

      const loaded = await loadTenants();

      if (!isCurrentRequest()) {
        return;
      }

      if (loaded === "loaded" && selectTenant(tenant.publicId)) {
        navigate(paths.tenant.overview(tenant.publicId));
      } else {
        setNotice(
          "Doanh nghiệp đã được tạo. Bạn có thể tải lại danh sách để tiếp tục.",
        );
      }
    } catch (error: unknown) {
      if (isCurrentRequest()) {
        setCreateError(getCreateError(error));
      }
    } finally {
      if (pendingRequest.current === controller) {
        const current = isCurrentRequest();

        pendingRequest.current = null;

        if (current) {
          setCreating(false);
        }
      }
    }
  }

  function handleSelectTenant(tenantId: string) {
    if (busy) {
      return;
    }

    setNotice(null);

    if (selectTenant(tenantId)) {
      navigate(paths.tenant.overview(tenantId));
    }
  }

  function handleToggleForm() {
    if (busy) {
      return;
    }

    setCreateError(null);

    setShowForm((current) => !current);
  }

  return (
    <main className="min-h-dvh bg-muted/30">
      <header className="border-b bg-background">
        <div
          className="mx-auto flex min-h-16 max-w-6xl
            flex-wrap items-center justify-between
            gap-4 px-5 py-3 sm:px-8"
        >
          <Link
            to={paths.home}
            className="flex items-center gap-2 text-xl font-bold"
          >
            <Building2 className="size-6 text-primary" aria-hidden="true" />
            BizOS
          </Link>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to={paths.tenant.invitations}>Lời mời tham gia</Link>
            </Button>

            <Button asChild variant="outline">
              <Link to={paths.account.profile}>
                <UserRound className="size-4" aria-hidden="true" />
                Tài khoản của tôi
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div
        className="mx-auto max-w-6xl space-y-8
          px-5 py-10 sm:px-8 sm:py-14"
      >
        <section
          className="flex flex-col justify-between
            gap-5 sm:flex-row sm:items-center"
        >
          <div className="space-y-2">
            <h1
              className="text-3xl font-bold
                tracking-tight sm:text-4xl"
            >
              Doanh nghiệp của bạn
            </h1>

            <p className="text-muted-foreground">
              Chọn doanh nghiệp để bắt đầu làm việc với BizOS.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setNotice(null);

                void loadTenants();
              }}
            >
              <RefreshCw
                className={`size-4 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Tải lại
            </Button>

            <Button
              type="button"
              disabled={busy || state.status !== "success"}
              onClick={handleToggleForm}
            >
              {showForm ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}

              {showForm ? "Đóng biểu mẫu" : "Tạo doanh nghiệp"}
            </Button>
          </div>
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

        {showForm && (
          <section
            aria-labelledby="create-tenant-title"
            className="rounded-2xl border
              bg-background p-6"
          >
            <h2 id="create-tenant-title" className="text-lg font-semibold">
              Tạo doanh nghiệp mới
            </h2>

            <form
              noValidate
              onSubmit={handleCreateTenant}
              className="mt-5 max-w-lg space-y-4"
              aria-busy={creating}
            >
              {createError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200
                    bg-red-50 p-3 text-sm text-red-800"
                >
                  {createError}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="tenant-name" className="text-sm font-medium">
                  Tên doanh nghiệp
                </label>

                <Input
                  id="tenant-name"
                  value={name}
                  maxLength={150}
                  readOnly={creating}
                  required
                  placeholder="Ví dụ: The Green Coffee"
                  className="h-11"
                  onChange={(event) => {
                    setName(event.target.value);
                  }}
                />
              </div>

              <Button
                type="submit"
                disabled={busy || state.status !== "success"}
              >
                {creating ? (
                  <>
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Đang tạo...
                  </>
                ) : (
                  "Tạo doanh nghiệp"
                )}
              </Button>
            </form>
          </section>
        )}

        {activeTenant && (
          <section
            aria-label="Doanh nghiệp đang làm việc"
            className="flex items-center gap-4 rounded-2xl
              border border-emerald-200 bg-emerald-50 p-5"
          >
            <CheckCircle2
              className="size-6 shrink-0 text-emerald-700"
              aria-hidden="true"
            />

            <div className="min-w-0">
              <p className="text-sm text-emerald-800">
                Doanh nghiệp đang làm việc
              </p>

              <h2 className="break-words font-semibold">{activeTenant.name}</h2>

              <p className="text-sm text-muted-foreground">
                {roleLabels[activeTenant.role]}
              </p>
            </div>
          </section>
        )}

        <section
          aria-label="Danh sách doanh nghiệp"
          aria-busy={loading}
          className="space-y-4"
        >
          <h2 className="text-lg font-semibold">
            Danh sách doanh nghiệp
            {state.status === "success" && (
              <span
                className="ml-2 text-sm font-normal
                  text-muted-foreground"
              >
                ({state.tenants.length})
              </span>
            )}
          </h2>

          {(state.status === "idle" || loading) && (
            <div
              role="status"
              className="flex min-h-44 items-center
                justify-center gap-3 rounded-2xl
                border bg-background text-muted-foreground"
            >
              <LoaderCircle
                className="size-5 animate-spin text-primary"
                aria-hidden="true"
              />
              Đang tải doanh nghiệp...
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
                onClick={() => {
                  void loadTenants();
                }}
              >
                Thử lại
              </Button>
            </div>
          )}

          {state.status === "success" && state.tenants.length === 0 && (
            <div
              className="flex min-h-64 flex-col
                  items-center justify-center gap-4
                  rounded-2xl border border-dashed
                  bg-background p-8 text-center"
            >
              <Building2
                className="size-10 text-muted-foreground"
                aria-hidden="true"
              />

              <h3 className="font-semibold">
                Bạn chưa tham gia doanh nghiệp nào
              </h3>

              <Button
                disabled={busy}
                onClick={() => {
                  setShowForm(true);
                }}
              >
                Tạo doanh nghiệp đầu tiên
              </Button>
            </div>
          )}

          {state.status === "success" && (
            <div
              className="grid gap-4
                sm:grid-cols-2 lg:grid-cols-3"
            >
              {state.tenants.map((tenant) => {
                const selected = activeTenant?.publicId === tenant.publicId;

                return (
                  <article
                    key={tenant.publicId}
                    className={`flex flex-col gap-5
                      rounded-2xl border bg-background p-5
                      ${selected ? "border-primary ring-1 ring-primary" : ""}`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="flex size-12 shrink-0
                          items-center justify-center rounded-xl
                          bg-primary/10 text-primary"
                      >
                        <Building2 className="size-6" aria-hidden="true" />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <h3 className="break-words font-semibold">
                          {tenant.name}
                        </h3>

                        <p className="text-sm text-muted-foreground">
                          {roleLabels[tenant.role]}
                        </p>
                      </div>
                    </div>

                    <div>
                      <span
                        className="rounded-full bg-emerald-50
                          px-3 py-1 text-xs font-medium
                          text-emerald-700"
                      >
                        Đang hoạt động
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant={selected ? "outline" : "default"}
                      className="mt-auto w-full"
                      disabled={busy}
                      onClick={() => {
                        handleSelectTenant(tenant.publicId);
                      }}
                    >
                      {selected && (
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                      )}

                      {selected ? "Tiếp tục làm việc" : "Mở doanh nghiệp"}
                    </Button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export function TenantSelectionPage() {
  const auth = useAuthState();

  const state = useTenantState();

  const identity = getTenantIdentity(auth);

  if (!identity || !isSameTenantIdentity(identity, state.identity)) {
    return (
      <div
        role="status"
        className="flex min-h-dvh items-center
          justify-center gap-3 text-muted-foreground"
      >
        <LoaderCircle
          className="size-5 animate-spin text-primary"
          aria-hidden="true"
        />
        Đang khởi tạo không gian làm việc...
      </div>
    );
  }

  return (
    <TenantSelectionContent
      key={`${identity.userPublicId}:${identity.sessionPublicId}`}
    />
  );
}
