import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import { createAuthBootstrap } from "../../../../src/features/core/auth/services/auth-bootstrap.service";

const sessionId = "11111111-1111-4111-8111-111111111111";

const otherSessionId = "22222222-2222-4222-8222-222222222222";

const timestamp = "2026-12-21T00:00:00Z";

const expiresAt = "2030-01-01T00:00:00Z";

const refreshResponse = {
  accessToken: "header.payload.signature",
  tokenType: "Bearer" as const,
  expiresIn: 900,
  expiresAt,
};

const user = {
  publicId: "33333333-3333-4333-8333-333333333333",
  fullName: "BizOS Test User",
  email: "login.test@bizos.local",
  avatarUrl: null,
  phoneNumber: null,
  status: "ACTIVE" as const,
  emailVerified: true,
  createdAt: timestamp,
  lastLoginAt: timestamp,
};

const sessions = [
  {
    publicId: sessionId,
    ipAddress: "127.0.0.1",
    userAgent: "BizOS Test",
    status: "ACTIVE" as const,
    current: true,
    createdAt: timestamp,
    lastActivityAt: timestamp,
    expiresAt,
  },
];

function setup() {
  const store = createAuthStore();

  const api = {
    refresh: vi.fn(async () => refreshResponse),

    getCurrentUser: vi.fn(async () => user),

    getSessions: vi.fn(async () => sessions),
  };

  const service = createAuthBootstrap(store, api);

  return {
    store,
    api,
    service,
  };
}

describe("authentication bootstrap synchronization", () => {
  let context: ReturnType<typeof setup>;

  beforeEach(() => {
    context = setup();
  });

  afterEach(() => {
    context.store.clearSession();
  });

  it("should restore the expected session", async () => {
    const expectedState = context.store.prepareSyncBootstrap();

    expect(expectedState).not.toBeNull();

    const result = await context.service.bootstrapForSession(
      sessionId,
      expectedState!,
    );

    expect(result).toBe("authenticated");

    expect(context.store.getSession()?.response.session.publicId).toBe(
      sessionId,
    );
  });

  it("should reject a different session", async () => {
    const expectedState = context.store.prepareSyncBootstrap();

    const result = await context.service.bootstrapForSession(
      otherSessionId,
      expectedState!,
    );

    expect(result).toBe("anonymous");

    expect(context.store.getSession()).toBeNull();
  });

  it("should ignore an outdated synchronization request", async () => {
    const expectedState = context.store.prepareSyncBootstrap();

    context.store.clearSession("remote-logout");

    const result = await context.service.bootstrapForSession(
      sessionId,
      expectedState!,
    );

    expect(result).toBe("ignored");

    expect(context.api.refresh).not.toHaveBeenCalled();
  });

  it("should wait for a previous bootstrap", async () => {
    let resolveRefresh!: (value: typeof refreshResponse) => void;

    context.api.refresh.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const previousBootstrap = context.service.bootstrap();

    const expectedState = context.store.prepareSyncBootstrap();

    const synchronization = context.service.bootstrapForSession(
      sessionId,
      expectedState!,
    );

    expect(context.api.refresh).toHaveBeenCalledTimes(1);

    resolveRefresh(refreshResponse);

    expect(await previousBootstrap).toBe("ignored");

    expect(await synchronization).toBe("authenticated");

    expect(context.api.refresh).toHaveBeenCalledTimes(2);
  });

  it("should not restore after logout while waiting", async () => {
    let resolveRefresh!: (value: typeof refreshResponse) => void;

    context.api.refresh.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const previousBootstrap = context.service.bootstrap();

    const expectedState = context.store.prepareSyncBootstrap();

    const synchronization = context.service.bootstrapForSession(
      sessionId,
      expectedState!,
    );

    context.store.clearSession("remote-logout");

    resolveRefresh(refreshResponse);

    expect(await previousBootstrap).toBe("ignored");

    expect(await synchronization).toBe("ignored");

    expect(context.api.refresh).toHaveBeenCalledTimes(1);

    expect(context.store.getState().status).toBe("anonymous");
  });
});
