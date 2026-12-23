import { describe, expect, it, vi } from "vitest";

import { createTenantApi } from "../../../src/features/core/tenant/api/tenant.api";

import {
  inviteMemberRequestSchema,
  productResponseSchema,
} from "../../../src/features/core/tenant/schemas/tenant.schemas";

const tenantId = "11111111-1111-4111-8111-111111111111";

const branchId = "22222222-2222-4222-8222-222222222222";

const accessToken = "test-access-token";

const tenant = {
  publicId: tenantId,
  name: "BizCoffee Test",
  status: "ACTIVE",
  role: "OWNER",
};

const branch = {
  publicId: branchId,
  name: "Chi nhánh Hà Nội",
  address: null,
  status: "ACTIVE",
};

const product = {
  code: "BIZCOFFEE",
  name: "BizCoffee",
  activated: true,
  activatedAt: "2026-12-24T00:00:00.123456Z",
};

function createContext() {
  const client = {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  };

  const api = createTenantApi(client);

  return {
    client,
    api,
  };
}

describe("tenant api", () => {
  it("should load tenants with unauthorized recovery", async () => {
    const { client, api } = createContext();

    client.get.mockResolvedValue({
      data: [tenant],
    });

    expect(await api.getMyTenants(accessToken)).toEqual([tenant]);

    expect(client.get).toHaveBeenCalledWith("/tenants", {
      accessToken,
      recoverUnauthorized: true,
    });
  });

  it("should create tenant with normalized name", async () => {
    const { client, api } = createContext();

    client.post.mockResolvedValue({
      data: tenant,
    });

    expect(
      await api.createTenant(
        {
          name: "  BizCoffee Test  ",
        },
        accessToken,
      ),
    ).toEqual(tenant);

    expect(client.post).toHaveBeenCalledWith(
      "/tenants",
      {
        name: "BizCoffee Test",
      },
      {
        accessToken,
      },
    );
  });

  it("should reject invalid tenant name", async () => {
    const { client, api } = createContext();

    await expect(
      api.createTenant(
        {
          name: "   ",
        },
        accessToken,
      ),
    ).rejects.toMatchObject({
      code: "INVALID_TENANT_REQUEST",
    });

    expect(client.post).not.toHaveBeenCalled();
  });

  it("should reject invalid tenant id", async () => {
    const { client, api } = createContext();

    await expect(
      api.getTenant("../another-tenant", accessToken),
    ).rejects.toMatchObject({
      code: "INVALID_TENANT_REQUEST",
    });

    expect(client.get).not.toHaveBeenCalled();
  });

  it("should reject invalid response", async () => {
    const { client, api } = createContext();

    client.get.mockResolvedValue({
      data: [
        {
          publicId: tenantId,
        },
      ],
    });

    await expect(api.getMyTenants(accessToken)).rejects.toMatchObject({
      code: "INVALID_TENANT_RESPONSE",
      kind: "invalid-response",
    });
  });

  it("should reject owner invitation role", () => {
    const result = inviteMemberRequestSchema.safeParse({
      email: "member@example.com",
      role: "OWNER",
    });

    expect(result.success).toBe(false);
  });

  it("should create branch inside selected tenant", async () => {
    const { client, api } = createContext();

    client.post.mockResolvedValue({
      data: branch,
    });

    expect(
      await api.createBranch(
        tenantId,
        {
          name: "Chi nhánh Hà Nội",
          address: "",
        },
        accessToken,
      ),
    ).toEqual(branch);

    expect(client.post).toHaveBeenCalledWith(
      `/tenants/${tenantId}/branches`,
      {
        name: "Chi nhánh Hà Nội",
        address: null,
      },
      {
        accessToken,
      },
    );
  });

  it("should activate product without automatic recovery", async () => {
    const { client, api } = createContext();

    client.post.mockResolvedValue({
      data: product,
    });

    expect(
      await api.activateProduct(tenantId, "BIZCOFFEE", accessToken),
    ).toEqual(product);

    expect(client.post).toHaveBeenCalledWith(
      `/tenants/${tenantId}/products/BIZCOFFEE/activate`,
      undefined,
      {
        accessToken,
      },
    );
  });

  it("should reject missing product activation time", () => {
    const result = productResponseSchema.safeParse({
      ...product,
      activatedAt: null,
    });

    expect(result.success).toBe(false);
  });

  it("should check access using empty response", async () => {
    const { client, api } = createContext();

    client.get.mockResolvedValue({
      data: null,
    });

    await expect(
      api.checkProductAccess(tenantId, "BIZCOFFEE", accessToken),
    ).resolves.toBeUndefined();

    expect(client.get).toHaveBeenCalledWith(
      `/tenants/${tenantId}/products/BIZCOFFEE/access`,
      {
        accessToken,
        recoverUnauthorized: true,
      },
    );
  });
});
