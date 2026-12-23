import type { TenantRole } from "../types/tenant.types";

export const TENANT_ROLE_LABELS: Record<TenantRole, string> = {
  OWNER: "Chủ doanh nghiệp",

  ADMIN: "Quản trị viên",

  MANAGER: "Quản lý",

  CASHIER: "Thu ngân",

  STAFF: "Nhân viên",
};
