import type { TenantResponse } from "./tenant.types";

export interface TenantIdentity {
  readonly userPublicId: string;

  readonly sessionPublicId: string;
}

export type TenantStatus = "idle" | "loading" | "success" | "error";

export interface TenantState {
  readonly identity: TenantIdentity | null;

  readonly status: TenantStatus;

  readonly tenants: readonly TenantResponse[];

  readonly activeTenantId: string | null;

  readonly errorMessage: string | null;
}

export type TenantLoadResult = "loaded" | "failed" | "ignored";
