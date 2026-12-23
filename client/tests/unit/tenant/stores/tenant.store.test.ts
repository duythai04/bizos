import { afterEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import type { AuthLoginResponse } from "../../../../src/features/core/auth/types/auth-state.types";

import { createTenantStore } from "../../../../src/features/core/tenant/stores/tenant.store";

import { selectActiveTenant } from "../../../../src/features/core/tenant/stores/tenant.selectors";

import type { TenantResponse } from "../../../../src/features/core/tenant/types/tenant.types";

const tenantA: TenantResponse = {
  publicId: "11111111-1111-4111-8111-111111111111",

  name: "BizCoffee A",

  status: "ACTIVE",

  role: "OWNER",
};

const tenantB: TenantResponse = {
  publicId: "22222222-2222-4222-8222-222222222222",

  name: "BizCoffee B",

  status: "ACTIVE",

  role: "STAFF",
};

const loginResponse: AuthLoginResponse = {
  accessToken: "test-access-token",

  tokenType: "Bearer",

  expiresIn: 900,

  user: {
    publicId: "33333333-3333-4333-8333-333333333333",

    fullName: "BizOS Test Owner",

    email: "owner@example.com",

    avatarUrl: null,

    status: "ACTIVE",

    emailVerified: true,
  },

  session: {
    publicId: "44444444-4444-4444-8444-444444444444",

    expiresAt: "2030-01-01T00:00:00Z",
  },
};

const cleanups: Array<() => void> = [];

function createContext(authenticated = true) {
  const auth = createAuthStore();

  if (authenticated) {
    auth.setAuthenticated(loginResponse);
  }

  const api = {
    getMyTenants: vi.fn().mockResolvedValue([tenantA, tenantB]),
  };

  const store = createTenantStore(auth, api);

  cleanups.push(() => {
    store.dispose();

    auth.clearSession();
  });

  return {
    auth,
    api,
    store,
  };
}

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => {
    cleanup();
  });
});

describe("tenant store", () => {
  it("should not load tenants without authentication", async () => {
    const { store, api } = createContext(false);

    expect(await store.loadTenants()).toBe("ignored");

    expect(api.getMyTenants).not.toHaveBeenCalled();
  });

  it("should load and select tenant", async () => {
    const { store, api } = createContext();

    expect(await store.loadTenants()).toBe("loaded");

    expect(store.getState().tenants).toEqual([tenantA, tenantB]);

    expect(store.selectTenant(tenantA.publicId)).toBe(true);

    expect(selectActiveTenant(store.getState())).toEqual(tenantA);

    expect(api.getMyTenants).toHaveBeenCalledWith(loginResponse.accessToken, {
      signal: expect.any(AbortSignal),
    });
  });

  it("should reject foreign tenant selection", async () => {
    const { store } = createContext();

    await store.loadTenants();

    store.selectTenant(tenantA.publicId);

    expect(store.selectTenant("99999999-9999-4999-8999-999999999999")).toBe(
      false,
    );

    expect(store.getState().activeTenantId).toBe(tenantA.publicId);
  });

  it("should preserve active tenant during token refresh", async () => {
    const { store, auth } = createContext();

    await store.loadTenants();

    store.selectTenant(tenantA.publicId);

    const attempt = auth.beginRefresh();

    if (!attempt) {
      throw new Error("Refresh attempt was not created");
    }

    expect(selectActiveTenant(store.getState())).toEqual(tenantA);

    auth.completeRefresh(attempt, {
      accessToken: "refreshed-token",

      tokenType: "Bearer",

      expiresIn: 900,
    });

    expect(selectActiveTenant(store.getState())).toEqual(tenantA);
  });

  it("should clear tenant state after logout", async () => {
    const { store, auth } = createContext();

    await store.loadTenants();

    store.selectTenant(tenantA.publicId);

    auth.clearSession();

    expect(store.getState()).toMatchObject({
      identity: null,

      status: "idle",

      tenants: [],

      activeTenantId: null,
    });
  });

  it("should ignore stale response after switching accounts", async () => {
    const { store, api, auth } = createContext();

    let resolveRequest!: (tenants: TenantResponse[]) => void;

    api.getMyTenants.mockReturnValueOnce(
      new Promise<TenantResponse[]>((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const request = store.loadTenants();

    await Promise.resolve();

    auth.setAuthenticated({
      ...loginResponse,

      user: {
        ...loginResponse.user,

        publicId: "55555555-5555-4555-8555-555555555555",

        email: "another@example.com",
      },

      session: {
        ...loginResponse.session,

        publicId: "66666666-6666-4666-8666-666666666666",
      },
    });

    resolveRequest([tenantA]);

    expect(await request).toBe("ignored");

    expect(store.getState().tenants).toEqual([]);

    expect(store.getState().activeTenantId).toBeNull();
  });

  it("should share concurrent tenant load requests", async () => {
    const { store, api } = createContext();

    const first = store.loadTenants();

    const second = store.loadTenants();

    expect(first).toBe(second);

    await Promise.all([first, second]);

    expect(api.getMyTenants).toHaveBeenCalledTimes(1);
  });

  it("should clear active tenant when membership is removed", async () => {
    const { store, api } = createContext();

    await store.loadTenants();

    store.selectTenant(tenantA.publicId);

    api.getMyTenants.mockResolvedValueOnce([tenantB]);

    await store.loadTenants();

    expect(store.getState().activeTenantId).toBeNull();

    expect(selectActiveTenant(store.getState())).toBeNull();
  });

  it("should clear active context after load failure", async () => {
    const { store, api } = createContext();

    await store.loadTenants();

    store.selectTenant(tenantA.publicId);

    api.getMyTenants.mockRejectedValueOnce(new Error("Network unavailable"));

    expect(await store.loadTenants()).toBe("failed");

    expect(store.getState()).toMatchObject({
      status: "error",

      tenants: [],

      activeTenantId: null,
    });
  });

  it("should not restore cleared selection from pending request", async () => {
    const { store, api } = createContext();

    await store.loadTenants();

    store.selectTenant(tenantA.publicId);

    let resolveRequest!: (tenants: TenantResponse[]) => void;

    api.getMyTenants.mockReturnValueOnce(
      new Promise<TenantResponse[]>((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const request = store.loadTenants();

    await Promise.resolve();

    store.clearActiveTenant();

    resolveRequest([tenantA, tenantB]);

    expect(await request).toBe("ignored");

    expect(store.getState().activeTenantId).toBeNull();
  });
});
