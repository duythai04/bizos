import type { z } from "zod";

import { httpClient } from "@/lib/http/http-client";

import { TENANT_ENDPOINTS } from "./tenant.endpoints";

import {
  parseTenantRequest,
  parseTenantResponse,
  tenantNameRequestSchema,
  tenantResponseSchema,
  tenantListResponseSchema,
  inviteMemberRequestSchema,
  updateMemberRoleRequestSchema,
  tenantMemberResponseSchema,
  tenantMemberListResponseSchema,
  tenantInvitationListResponseSchema,
  branchRequestSchema,
  branchStatusRequestSchema,
  branchResponseSchema,
  branchListResponseSchema,
  productResponseSchema,
  productListResponseSchema,
  emptyTenantResponseSchema,
} from "../schemas/tenant.schemas";

import type {
  TenantNameRequest,
  InviteMemberRequest,
  UpdateMemberRoleRequest,
  BranchRequest,
  BranchStatusRequest,
  TenantRequestOptions,
} from "../types/tenant.types";

type TenantHttpClient = Pick<
  typeof httpClient,
  "get" | "post" | "put" | "delete"
>;

export function createTenantApi(client: TenantHttpClient) {
  async function read<T>(
    endpoint: string,
    schema: z.ZodType<T>,
    accessToken: string,
    options: TenantRequestOptions,
  ): Promise<T> {
    const response = await client.get<unknown>(endpoint, {
      ...options,
      accessToken,
      recoverUnauthorized: true,
    });

    return parseTenantResponse(schema, response.data);
  }

  async function post<T, TBody>(
    endpoint: string,
    schema: z.ZodType<T>,
    data: TBody,
    accessToken: string,
    options: TenantRequestOptions,
  ): Promise<T> {
    const response = await client.post<unknown, TBody>(endpoint, data, {
      ...options,
      accessToken,
    });

    return parseTenantResponse(schema, response.data);
  }

  async function put<T, TBody>(
    endpoint: string,
    schema: z.ZodType<T>,
    data: TBody,
    accessToken: string,
    options: TenantRequestOptions,
  ): Promise<T> {
    const response = await client.put<unknown, TBody>(endpoint, data, {
      ...options,
      accessToken,
    });

    return parseTenantResponse(schema, response.data);
  }

  async function getMyTenants(
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return read(
      TENANT_ENDPOINTS.tenants,
      tenantListResponseSchema,
      accessToken,
      options,
    );
  }

  async function createTenant(
    data: TenantNameRequest,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return post(
      TENANT_ENDPOINTS.tenants,
      tenantResponseSchema,
      parseTenantRequest(tenantNameRequestSchema, data),
      accessToken,
      options,
    );
  }

  async function getTenant(
    tenantId: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return read(
      TENANT_ENDPOINTS.tenant(tenantId),
      tenantResponseSchema,
      accessToken,
      options,
    );
  }

  async function updateTenant(
    tenantId: string,
    data: TenantNameRequest,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return put(
      TENANT_ENDPOINTS.tenant(tenantId),
      tenantResponseSchema,
      parseTenantRequest(tenantNameRequestSchema, data),
      accessToken,
      options,
    );
  }

  async function getMembers(
    tenantId: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return read(
      TENANT_ENDPOINTS.members(tenantId),
      tenantMemberListResponseSchema,
      accessToken,
      options,
    );
  }

  async function inviteMember(
    tenantId: string,
    data: InviteMemberRequest,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return post(
      TENANT_ENDPOINTS.inviteMember(tenantId),
      tenantMemberResponseSchema,
      parseTenantRequest(inviteMemberRequestSchema, data),
      accessToken,
      options,
    );
  }

  async function getMyInvitations(
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return read(
      TENANT_ENDPOINTS.invitations,
      tenantInvitationListResponseSchema,
      accessToken,
      options,
    );
  }

  async function acceptInvitation(
    invitationId: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return post(
      TENANT_ENDPOINTS.acceptInvitation(invitationId),
      tenantResponseSchema,
      undefined,
      accessToken,
      options,
    );
  }

  async function declineInvitation(
    invitationId: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ): Promise<void> {
    await post(
      TENANT_ENDPOINTS.declineInvitation(invitationId),
      emptyTenantResponseSchema,
      undefined,
      accessToken,
      options,
    );
  }

  async function updateMemberRole(
    tenantId: string,
    memberId: string,
    data: UpdateMemberRoleRequest,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return put(
      TENANT_ENDPOINTS.memberRole(tenantId, memberId),
      tenantMemberResponseSchema,
      parseTenantRequest(updateMemberRoleRequestSchema, data),
      accessToken,
      options,
    );
  }

  async function disableMember(
    tenantId: string,
    memberId: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ): Promise<void> {
    const response = await client.delete<unknown>(
      TENANT_ENDPOINTS.member(tenantId, memberId),
      {
        ...options,
        accessToken,
      },
    );

    parseTenantResponse(emptyTenantResponseSchema, response.data);
  }

  async function getBranches(
    tenantId: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return read(
      TENANT_ENDPOINTS.branches(tenantId),
      branchListResponseSchema,
      accessToken,
      options,
    );
  }

  async function createBranch(
    tenantId: string,
    data: BranchRequest,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return post(
      TENANT_ENDPOINTS.branches(tenantId),
      branchResponseSchema,
      parseTenantRequest(branchRequestSchema, data),
      accessToken,
      options,
    );
  }

  async function getBranch(
    tenantId: string,
    branchId: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return read(
      TENANT_ENDPOINTS.branch(tenantId, branchId),
      branchResponseSchema,
      accessToken,
      options,
    );
  }

  async function updateBranch(
    tenantId: string,
    branchId: string,
    data: BranchRequest,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return put(
      TENANT_ENDPOINTS.branch(tenantId, branchId),
      branchResponseSchema,
      parseTenantRequest(branchRequestSchema, data),
      accessToken,
      options,
    );
  }

  async function updateBranchStatus(
    tenantId: string,
    branchId: string,
    data: BranchStatusRequest,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return put(
      TENANT_ENDPOINTS.branchStatus(tenantId, branchId),
      branchResponseSchema,
      parseTenantRequest(branchStatusRequestSchema, data),
      accessToken,
      options,
    );
  }

  async function getProducts(
    tenantId: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return read(
      TENANT_ENDPOINTS.products(tenantId),
      productListResponseSchema,
      accessToken,
      options,
    );
  }

  async function activateProduct(
    tenantId: string,
    code: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ) {
    return post(
      TENANT_ENDPOINTS.activateProduct(tenantId, code),
      productResponseSchema,
      undefined,
      accessToken,
      options,
    );
  }

  async function checkProductAccess(
    tenantId: string,
    code: string,
    accessToken: string,
    options: TenantRequestOptions = {},
  ): Promise<void> {
    await read(
      TENANT_ENDPOINTS.productAccess(tenantId, code),
      emptyTenantResponseSchema,
      accessToken,
      options,
    );
  }

  return Object.freeze({
    getMyTenants,
    createTenant,
    getTenant,
    updateTenant,

    getMembers,
    inviteMember,
    getMyInvitations,
    acceptInvitation,
    declineInvitation,
    updateMemberRole,
    disableMember,

    getBranches,
    createBranch,
    getBranch,
    updateBranch,
    updateBranchStatus,

    getProducts,
    activateProduct,
    checkProductAccess,
  });
}

export const tenantApi = createTenantApi(httpClient);
