import { useCallback, useState } from "react";

import type { FormEvent } from "react";

import { Navigate } from "react-router-dom";

import { LoaderCircle, RefreshCw, UserPlus, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { paths } from "@/routes/paths";

import { useAuthState } from "../../auth/hooks/useAuthState";

import { tenantApi } from "../api";

import { useActiveTenant } from "../hooks/useTenantState";

import { useTenantResource } from "../hooks/useTenantResource";

import {
  inviteMemberRequestSchema,
  assignableTenantRoleSchema,
} from "../schemas/tenant.schemas";

import {
  canManageTenantMembers,
  canManageTenantMember,
  getAssignableRoles,
} from "../utils/tenant-permissions";

import { TENANT_ROLE_LABELS } from "../utils/tenant-role";

import type {
  AssignableTenantRole,
  TenantResponse,
  TenantMemberResponse,
  TenantMembershipStatus,
} from "../types/tenant.types";

const membershipLabels: Record<TenantMembershipStatus, string> = {
  ACTIVE: "Đang hoạt động",

  PENDING: "Chờ chấp nhận",

  DISABLED: "Đã vô hiệu hóa",
};

interface MembersContentProps {
  tenant: TenantResponse;

  userPublicId: string;
}

function MembersContent({ tenant, userPublicId }: MembersContentProps) {
  const readMembers = useCallback(
    (accessToken: string, signal: AbortSignal) =>
      tenantApi.getMembers(tenant.publicId, accessToken, { signal }),

    [tenant.publicId],
  );

  const { state, reload, mutate, busy, mutating, mutationError, notice } =
    useTenantResource(readMembers, tenant.publicId);

  const roles = getAssignableRoles(tenant.role);

  const [email, setEmail] = useState("");

  const [role, setRole] = useState<AssignableTenantRole>("STAFF");

  const [formError, setFormError] = useState<string | null>(null);

  const canSubmit = !busy && state.status === "success";

  function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    const result = inviteMemberRequestSchema.safeParse({
      email,
      role,
    });

    if (!result.success || !roles.includes(role)) {
      setFormError("Vui lòng nhập email và vai trò hợp lệ.");

      return;
    }

    setFormError(null);

    void mutate(
      (accessToken, signal) =>
        tenantApi.inviteMember(
          tenant.publicId,

          result.data,

          accessToken,

          { signal },
        ),

      "Đã gửi lời mời tham gia doanh nghiệp.",

      () => {
        setEmail("");

        setRole("STAFF");
      },
    );
  }

  function handleRoleChange(
    member: TenantMemberResponse,

    value: string,
  ) {
    if (
      !canSubmit ||
      !canManageTenantMember(tenant.role, userPublicId, member)
    ) {
      return;
    }

    const result = assignableTenantRoleSchema.safeParse(value);

    if (
      !result.success ||
      !roles.includes(result.data) ||
      member.role === result.data
    ) {
      return;
    }

    if (!window.confirm(`Thay đổi vai trò của ${member.fullName}?`)) {
      return;
    }

    void mutate(
      (accessToken, signal) =>
        tenantApi.updateMemberRole(
          tenant.publicId,

          member.publicId,

          {
            role: result.data,
          },

          accessToken,

          { signal },
        ),

      "Đã cập nhật vai trò thành viên.",
    );
  }

  function handleDisable(member: TenantMemberResponse) {
    if (
      !canSubmit ||
      !canManageTenantMember(tenant.role, userPublicId, member)
    ) {
      return;
    }

    if (!window.confirm(`Vô hiệu hóa quyền truy cập của ${member.fullName}?`)) {
      return;
    }

    void mutate(
      (accessToken, signal) =>
        tenantApi.disableMember(
          tenant.publicId,

          member.publicId,

          accessToken,

          { signal },
        ),

      "Đã vô hiệu hóa thành viên.",
    );
  }

  return (
    <div className="space-y-8">
      <section
        className="flex flex-wrap items-center
          justify-between gap-4"
      >
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Thành viên</h1>

          <p className="text-muted-foreground">
            Quản lý quyền truy cập vào {tenant.name}.
          </p>
        </div>

        <Button variant="outline" disabled={busy} onClick={() => void reload()}>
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

      <section className="rounded-2xl border bg-background p-6">
        <div className="flex items-center gap-2">
          <UserPlus className="size-5 text-primary" aria-hidden="true" />

          <h2 className="text-lg font-semibold">Mời thành viên</h2>
        </div>

        <form noValidate className="mt-5 space-y-4" onSubmit={handleInvite}>
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="member-email" className="text-sm font-medium">
                Email
              </label>

              <Input
                id="member-email"
                type="email"
                value={email}
                maxLength={254}
                placeholder="employee@example.com"
                disabled={!canSubmit}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="member-role" className="text-sm font-medium">
                Vai trò
              </label>

              <select
                id="member-role"
                className="h-9 w-full rounded-md
                  border bg-background px-3 text-sm"
                value={role}
                disabled={!canSubmit}
                onChange={(event) => {
                  const result = assignableTenantRoleSchema.safeParse(
                    event.target.value,
                  );

                  if (result.success) {
                    setRole(result.data);
                  }
                }}
              >
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {TENANT_ROLE_LABELS[item]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button type="submit" disabled={!canSubmit}>
            {mutating ? "Đang xử lý..." : "Gửi lời mời"}
          </Button>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-background">
        <div className="flex items-center gap-2 border-b p-5">
          <UsersRound className="size-5" aria-hidden="true" />

          <h2 className="font-semibold">Danh sách thành viên</h2>
        </div>

        {(state.status === "idle" || state.status === "loading") && (
          <div
            role="status"
            className="flex items-center
                justify-center gap-3 p-12"
          >
            <LoaderCircle
              className="size-5 animate-spin text-primary"
              aria-hidden="true"
            />
            Đang tải thành viên...
          </div>
        )}

        {state.status === "error" && (
          <div role="alert" className="space-y-3 p-6">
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
          <p className="p-8 text-center text-muted-foreground">
            Chưa có thành viên.
          </p>
        )}

        {state.status === "success" &&
          state.data?.map((member) => {
            const manageable = canManageTenantMember(
              tenant.role,
              userPublicId,
              member,
            );

            return (
              <article
                key={member.publicId}
                className="flex flex-col gap-4 border-b p-5
                  last:border-b-0 sm:flex-row
                  sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <h3 className="break-words font-semibold">
                    {member.fullName}

                    {member.userPublicId === userPublicId ? " (Bạn)" : ""}
                  </h3>

                  <p className="break-all text-sm text-muted-foreground">
                    {member.email}
                  </p>

                  <p className="text-sm">{TENANT_ROLE_LABELS[member.role]}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className="rounded-full bg-muted
                      px-3 py-1 text-xs font-medium"
                  >
                    {membershipLabels[member.status]}
                  </span>

                  {manageable && (
                    <>
                      <select
                        aria-label={`Vai trò của ${member.fullName}`}
                        value={member.role}
                        disabled={!canSubmit}
                        className="h-9 rounded-md
                          border bg-background px-3 text-sm"
                        onChange={(event) => {
                          handleRoleChange(member, event.target.value);
                        }}
                      >
                        {roles.map((item) => (
                          <option key={item} value={item}>
                            {TENANT_ROLE_LABELS[item]}
                          </option>
                        ))}
                      </select>

                      <Button
                        variant="outline"
                        disabled={!canSubmit}
                        className="text-destructive"
                        onClick={() => handleDisable(member)}
                      >
                        Vô hiệu hóa
                      </Button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
      </section>
    </div>
  );
}

export function TenantMembersPage() {
  const tenant = useActiveTenant();

  const user = useAuthState().session?.response.user;

  if (!tenant || !user) {
    return null;
  }

  if (!canManageTenantMembers(tenant.role)) {
    return <Navigate to={paths.error.forbidden} replace />;
  }

  return (
    <MembersContent
      key={`${tenant.publicId}:${user.publicId}:${tenant.role}`}
      tenant={tenant}
      userPublicId={user.publicId}
    />
  );
}
