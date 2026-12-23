import type {
  TenantRole,
  AssignableTenantRole,
  TenantMemberResponse,
} from "../types/tenant.types";

export function canManageTenantMembers(role: TenantRole): boolean {
  return role === "OWNER" || role === "ADMIN";
}

export function getAssignableRoles(
  role: TenantRole,
): readonly AssignableTenantRole[] {
  if (role === "OWNER") {
    return ["ADMIN", "MANAGER", "CASHIER", "STAFF"];
  }

  if (role === "ADMIN") {
    return ["MANAGER", "CASHIER", "STAFF"];
  }

  return [];
}

export function canManageTenantMember(
  actorRole: TenantRole,

  actorUserPublicId: string,

  member: TenantMemberResponse,
): boolean {
  if (!canManageTenantMembers(actorRole)) {
    return false;
  }

  if (
    member.userPublicId === actorUserPublicId ||
    member.role === "OWNER" ||
    member.status !== "ACTIVE"
  ) {
    return false;
  }

  return getAssignableRoles(actorRole).some((role) => role === member.role);
}
