import { z } from "zod";

import { ApiError } from "@/lib/http/api-error";

export const tenantPublicIdSchema = z.uuid();

export const tenantTimestampSchema = z.iso.datetime({
  offset: true,
});

export const tenantRoleSchema = z.enum([
  "OWNER",
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "STAFF",
]);

export const assignableTenantRoleSchema = z.enum([
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "STAFF",
]);

export const tenantStatusSchema = z.literal("ACTIVE");

export const tenantMembershipStatusSchema = z.enum([
  "PENDING",
  "ACTIVE",
  "DISABLED",
]);

export const branchStatusSchema = z.enum(["ACTIVE", "DISABLED"]);

export const tenantNameRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên doanh nghiệp.")
    .max(150, "Tên doanh nghiệp không được vượt quá 150 ký tự."),
});

export const inviteMemberRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email("Địa chỉ email không hợp lệ.")),

  role: assignableTenantRoleSchema,
});

export const updateMemberRoleRequestSchema = z.object({
  role: assignableTenantRoleSchema,
});

export const branchRequestSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên chi nhánh.").max(150),

  address: z
    .string()
    .trim()
    .max(500)
    .transform((value) => value || null)
    .nullable(),
});

export const branchStatusRequestSchema = z.object({
  status: branchStatusSchema,
});

export const tenantResponseSchema = z.object({
  publicId: tenantPublicIdSchema,

  name: z.string().min(1).max(150),

  status: tenantStatusSchema,

  role: tenantRoleSchema,
});

export const tenantListResponseSchema = z.array(tenantResponseSchema);

export const tenantMemberResponseSchema = z.object({
  publicId: tenantPublicIdSchema,

  userPublicId: tenantPublicIdSchema,

  fullName: z.string().min(1),

  email: z.email(),

  role: tenantRoleSchema,

  status: tenantMembershipStatusSchema,

  invitationExpiresAt: tenantTimestampSchema.nullable(),
});

export const tenantMemberListResponseSchema = z.array(
  tenantMemberResponseSchema,
);

export const tenantInvitationResponseSchema = z.object({
  publicId: tenantPublicIdSchema,

  tenantPublicId: tenantPublicIdSchema,

  tenantName: z.string().min(1).max(150),

  role: assignableTenantRoleSchema,

  expiresAt: tenantTimestampSchema,
});

export const tenantInvitationListResponseSchema = z.array(
  tenantInvitationResponseSchema,
);

export const branchResponseSchema = z.object({
  publicId: tenantPublicIdSchema,

  name: z.string().min(1).max(150),

  address: z.string().max(500).nullable(),

  status: branchStatusSchema,
});

export const branchListResponseSchema = z.array(branchResponseSchema);

export const productCodeSchema = z.string().regex(/^[A-Z0-9][A-Z0-9_-]{0,49}$/);

export const productResponseSchema = z
  .object({
    code: productCodeSchema,

    name: z.string().min(1),

    activated: z.boolean(),

    activatedAt: tenantTimestampSchema.nullable(),
  })
  .refine((value) => value.activated === (value.activatedAt !== null), {
    message: "Invalid product activation state",
  });

export const productListResponseSchema = z.array(productResponseSchema);

export const emptyTenantResponseSchema = z.null();

export function parseTenantRequest<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);

  if (!result.success) {
    throw new ApiError({
      kind: "unknown",
      code: "INVALID_TENANT_REQUEST",
      message: "Dữ liệu yêu cầu không hợp lệ.",
    });
  }

  return result.data;
}

export function parseTenantResponse<T>(
  schema: z.ZodType<T>,
  value: unknown,
): T {
  const result = schema.safeParse(value);

  if (!result.success) {
    throw new ApiError({
      kind: "invalid-response",
      code: "INVALID_TENANT_RESPONSE",
      message: "Dữ liệu doanh nghiệp không hợp lệ.",
    });
  }

  return result.data;
}
