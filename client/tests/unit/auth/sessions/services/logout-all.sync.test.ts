import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../../src/features/core/auth/stores/auth.store";

import {
  createAuthSyncChannel,
  parseAuthSyncMessage,
} from "../../../../../src/features/core/auth/services/auth-sync-channel";

import { createAuthSyncService } from "../../../../../src/features/core/auth/services/auth-sync.service";

import type {
  AuthSyncListener,
  AuthSyncEvent,
} from "../../../../../src/features/core/auth/types/auth-sync.types";

import type { AuthLoginResponse } from "../../../../../src/features/core/auth/types/auth-state.types";

const userId = "11111111-1111-4111-8111-111111111111";

const sessionId = "22222222-2222-4222-8222-222222222222";

const otherUserId = "33333333-3333-4333-8333-333333333333";

const loginResponse: AuthLoginResponse = {
  accessToken: "header.payload.signature",

  tokenType: "Bearer",

  expiresIn: 900,

  user: {
    publicId: userId,

    fullName: "BizOS Test User",

    email: "login.test@bizos.local",

    avatarUrl: null,

    status: "ACTIVE",

    emailVerified: true,
  },

  session: {
    publicId: sessionId,

    expiresAt: "2030-01-01T00:00:00Z",
  },
};

describe("logout all sync protocol", () => {
  it("should parse logout all message", () => {
    expect(
      parseAuthSyncMessage({
        version: 1,

        type: "logout-all",

        userId,
      }),
    ).toEqual({
      type: "logout-all",

      userId,
    });
  });

  it("should reject invalid user id", () => {
    expect(
      parseAuthSyncMessage({
        version: 1,

        type: "logout-all",

        userId: "invalid-id",
      }),
    ).toBeNull();
  });

  it("should reject unexpected message fields", () => {
    expect(
      parseAuthSyncMessage({
        version: 1,

        type: "logout-all",

        userId,

        unexpected: "invalid",
      }),
    ).toBeNull();
  });

  it("should publish account scoped logout all event", () => {
    const transport = {
      send: vi.fn(),

      subscribe: vi.fn(() => () => {}),

      close: vi.fn(),
    };

    const channel = createAuthSyncChannel(() => transport);

    channel.start(vi.fn());

    expect(
      channel.publish({
        type: "logout-all",

        userId,
      }),
    ).toBe(true);

    expect(transport.send).toHaveBeenCalledWith({
      version: 1,

      type: "logout-all",

      userId,
    });

    channel.stop();
  });
});

describe("logout all sync service", () => {
  let store: ReturnType<typeof createAuthStore>;

  let listener: AuthSyncListener | undefined;

  let stop: () => void;

  const channel = {
    start: vi.fn((handle: AuthSyncListener) => {
      listener = handle;

      return () => {
        listener = undefined;
      };
    }),

    publish: vi.fn<(event: AuthSyncEvent) => boolean>(),

    isRunning: vi.fn(() => true),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    channel.publish.mockReturnValue(true);

    store = createAuthStore();

    store.setAuthenticated(loginResponse);

    const service = createAuthSyncService(
      store,

      channel,

      async () => "ignored",
    );

    stop = service.start();
  });

  afterEach(() => {
    stop();

    store.clearSession();
  });

  it("should broadcast logout all for current account", () => {
    const attempt = store.beginLogout();

    if (!attempt) {
      throw new Error("Logout did not start");
    }

    store.completeLogout(
      attempt,

      "logout-all",
    );

    expect(channel.publish).toHaveBeenCalledWith({
      type: "logout-all",

      userId,
    });
  });

  it("should clear remote session belonging to same account", () => {
    listener?.({
      type: "logout-all",

      userId,
    });

    expect(store.getState()).toEqual({
      status: "anonymous",

      session: null,

      reason: "remote-logout",
    });
  });

  it("should ignore logout all from another account", () => {
    listener?.({
      type: "logout-all",

      userId: otherUserId,
    });

    expect(store.getState().status).toBe("authenticated");
  });

  it("should preserve ordinary logout synchronization", () => {
    const attempt = store.beginLogout();

    if (!attempt) {
      throw new Error("Logout did not start");
    }

    store.completeLogout(attempt);

    expect(channel.publish).toHaveBeenCalledWith({
      type: "logout",

      sessionId,
    });
  });
});
