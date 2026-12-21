import { describe, expect, it, vi } from "vitest";

import {
  createAuthSyncChannel,
  parseAuthSyncMessage,
  type AuthSyncTransport,
} from "../../../../src/features/core/auth/services/auth-sync-channel";

import type { AuthSyncMessage } from "../../../../src/features/core/auth/types/auth-sync.types";

const sessionId = "11111111-1111-4111-8111-111111111111";

function createMockTransport() {
  let listener: ((message: unknown) => void) | undefined;

  const send = vi.fn<(message: AuthSyncMessage) => void>();

  const close = vi.fn();

  const unsubscribe = vi.fn(() => {
    listener = undefined;
  });

  const subscribe = vi.fn((callback: (message: unknown) => void) => {
    listener = callback;

    return unsubscribe;
  });

  const transport: AuthSyncTransport = {
    send,
    subscribe,
    close,
  };

  function emit(message: unknown): void {
    listener?.(message);
  }

  return {
    transport,
    send,
    close,
    subscribe,
    unsubscribe,
    emit,
  };
}

describe("authentication sync message parser", () => {
  it("should parse login event", () => {
    expect(
      parseAuthSyncMessage({
        version: 1,
        type: "login",
        sessionId,
      }),
    ).toEqual({
      type: "login",
      sessionId,
    });
  });

  it("should parse logout event", () => {
    expect(
      parseAuthSyncMessage({
        version: 1,
        type: "logout",
        sessionId,
      }),
    ).toEqual({
      type: "logout",
      sessionId,
    });
  });

  it("should parse password reset event", () => {
    expect(
      parseAuthSyncMessage({
        version: 1,
        type: "password-reset",
      }),
    ).toEqual({
      type: "password-reset",
    });
  });

  it.each([
    {
      value: null,
    },
    {
      value: {
        version: 2,
        type: "login",
        sessionId,
      },
    },
    {
      value: {
        version: 1,
        type: "unknown",
      },
    },
    {
      value: {
        version: 1,
        type: "login",
      },
    },
    {
      value: {
        version: 1,
        type: "logout",
        sessionId: "invalid-session",
      },
    },
    {
      value: {
        version: 1,
        type: "login",
        sessionId,
        accessToken: "dummy-token",
      },
    },
    {
      value: {
        version: 1,
        type: "password-reset",
        password: "dummy-password",
      },
    },
  ])("should reject invalid message", ({ value }) => {
    expect(parseAuthSyncMessage(value)).toBeNull();
  });
});

describe("authentication sync channel", () => {
  it("should start transport", () => {
    const mock = createMockTransport();

    const channel = createAuthSyncChannel(() => mock.transport);

    const stop = channel.start(vi.fn());

    expect(channel.isRunning()).toBe(true);

    expect(mock.subscribe).toHaveBeenCalledTimes(1);

    stop();
  });

  it("should publish login event", () => {
    const mock = createMockTransport();

    const channel = createAuthSyncChannel(() => mock.transport);

    channel.start(vi.fn());

    expect(
      channel.publish({
        type: "login",
        sessionId,
      }),
    ).toBe(true);

    expect(mock.send).toHaveBeenCalledWith({
      version: 1,
      type: "login",
      sessionId,
    });

    channel.stop();
  });

  it("should not publish unapproved fields", () => {
    const mock = createMockTransport();

    const channel = createAuthSyncChannel(() => mock.transport);

    channel.start(vi.fn());

    const event = {
      type: "login" as const,
      sessionId,
      accessToken: "dummy-token",
    };

    expect(channel.publish(event)).toBe(true);

    expect(mock.send).toHaveBeenCalledWith({
      version: 1,
      type: "login",
      sessionId,
    });

    channel.stop();
  });

  it("should reject invalid outgoing event", () => {
    const mock = createMockTransport();

    const channel = createAuthSyncChannel(() => mock.transport);

    channel.start(vi.fn());

    expect(
      channel.publish({
        type: "logout",
        sessionId: "invalid-id",
      }),
    ).toBe(false);

    expect(mock.send).not.toHaveBeenCalled();

    channel.stop();
  });

  it("should receive valid logout event", () => {
    const mock = createMockTransport();

    const listener = vi.fn();

    const channel = createAuthSyncChannel(() => mock.transport);

    channel.start(listener);

    mock.emit({
      version: 1,
      type: "logout",
      sessionId,
    });

    expect(listener).toHaveBeenCalledTimes(1);

    expect(listener).toHaveBeenCalledWith({
      type: "logout",
      sessionId,
    });

    channel.stop();
  });

  it("should ignore invalid incoming event", () => {
    const mock = createMockTransport();

    const listener = vi.fn();

    const channel = createAuthSyncChannel(() => mock.transport);

    channel.start(listener);

    mock.emit({
      version: 99,
      type: "logout",
      sessionId,
    });

    expect(listener).not.toHaveBeenCalled();

    channel.stop();
  });

  it("should stop and release resources", () => {
    const mock = createMockTransport();

    const listener = vi.fn();

    const channel = createAuthSyncChannel(() => mock.transport);

    const stop = channel.start(listener);

    stop();

    expect(channel.isRunning()).toBe(false);

    expect(mock.unsubscribe).toHaveBeenCalledTimes(1);

    expect(mock.close).toHaveBeenCalledTimes(1);

    mock.emit({
      version: 1,
      type: "logout",
      sessionId,
    });

    expect(listener).not.toHaveBeenCalled();

    expect(
      channel.publish({
        type: "logout",
        sessionId,
      }),
    ).toBe(false);
  });

  it("should not start duplicate transport", () => {
    const mock = createMockTransport();

    const openTransport = vi.fn(() => mock.transport);

    const channel = createAuthSyncChannel(openTransport);

    const stop = channel.start(vi.fn());

    channel.start(vi.fn());

    expect(openTransport).toHaveBeenCalledTimes(1);

    expect(mock.subscribe).toHaveBeenCalledTimes(1);

    stop();
  });

  it("should handle unsupported transport", () => {
    const channel = createAuthSyncChannel(() => null);

    const stop = channel.start(vi.fn());

    expect(channel.isRunning()).toBe(false);

    expect(
      channel.publish({
        type: "password-reset",
      }),
    ).toBe(false);

    stop();
  });

  it("should handle transport send failure", () => {
    const mock = createMockTransport();

    mock.send.mockImplementation(() => {
      throw new Error("Transport unavailable");
    });

    const channel = createAuthSyncChannel(() => mock.transport);

    channel.start(vi.fn());

    expect(
      channel.publish({
        type: "logout",
        sessionId,
      }),
    ).toBe(false);

    channel.stop();
  });
});
