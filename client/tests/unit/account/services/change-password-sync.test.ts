import { afterEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import {
  createAuthSyncChannel,
  parseAuthSyncMessage,
} from "../../../../src/features/core/auth/services/auth-sync-channel";

import { createAuthSyncService } from "../../../../src/features/core/auth/services/auth-sync.service";

import { loginFixture } from "../fixtures/user-profile.fixture";

const sessionId = loginFixture.session.publicId;

const message = {
  version: 1,

  type: "password-changed",

  sessionId,
};

describe("change password authentication synchronization", () => {
  let dispose: (() => void) | undefined;

  function setup() {
    const store = createAuthStore();

    store.setAuthenticated(loginFixture);

    let listener: ((value: unknown) => void) | undefined;

    const send = vi.fn();

    const channel = createAuthSyncChannel(() => ({
      send,

      subscribe(nextListener) {
        listener = nextListener;

        return () => {
          listener = undefined;
        };
      },

      close() {},
    }));

    const restoreSession = vi.fn(async () => "ignored" as const);

    const sync = createAuthSyncService(
      store,

      channel,

      restoreSession,
    );

    const stop = sync.start();

    dispose = () => {
      stop();

      store.clearSession();
    };

    return {
      store,

      channel,

      send,

      receive(value: unknown) {
        listener?.(value);
      },
    };
  }

  afterEach(() => {
    dispose?.();

    dispose = undefined;
  });

  it("should parse a valid password changed event", () => {
    expect(parseAuthSyncMessage(message)).toEqual({
      type: "password-changed",

      sessionId,
    });
  });

  it("should reject an invalid session identifier", () => {
    expect(
      parseAuthSyncMessage({
        ...message,

        sessionId: "invalid-session",
      }),
    ).toBeNull();
  });

  it("should reject unexpected message fields", () => {
    expect(
      parseAuthSyncMessage({
        ...message,

        unexpectedField: "unexpected",
      }),
    ).toBeNull();
  });

  it("should publish a password changed event", () => {
    const { channel, send } = setup();

    expect(
      channel.publish({
        type: "password-changed",

        sessionId,
      }),
    ).toBe(true);

    expect(send).toHaveBeenCalledWith(message);
  });

  it("should clear a matching remote session", () => {
    const { store, receive } = setup();

    receive(message);

    expect(store.getState()).toMatchObject({
      status: "anonymous",

      reason: "remote-password-changed",
    });
  });

  it("should preserve an unrelated authenticated session", () => {
    const { store, receive } = setup();

    receive({
      ...message,

      sessionId: "770e8400-e29b-41d4-a716-446655440000",
    });

    expect(store.getState().status).toBe("authenticated");
  });

  it("should not rebroadcast remote password change events", () => {
    const { send, receive } = setup();

    receive(message);

    expect(send).not.toHaveBeenCalled();
  });
});
