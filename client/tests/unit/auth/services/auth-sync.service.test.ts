import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import { createAuthSyncService } from "../../../../src/features/core/auth/services/auth-sync.service";

import type {
  AuthIdleState,
  AuthLoginResponse,
} from "../../../../src/features/core/auth/types/auth-state.types";

import type {
  AuthSyncEvent,
  AuthSyncListener,
} from "../../../../src/features/core/auth/types/auth-sync.types";

import type { AuthBootstrapResult } from "../../../../src/features/core/auth/services/auth-bootstrap.service";

const sessionId = "11111111-1111-4111-8111-111111111111";

const otherSessionId = "22222222-2222-4222-8222-222222222222";

function createSession(publicId = sessionId): AuthLoginResponse {
  return {
    accessToken: "header.payload.signature",
    tokenType: "Bearer",
    expiresIn: 900,

    user: {
      publicId: "33333333-3333-4333-8333-333333333333",
      fullName: "BizOS Test User",
      email: "login.test@bizos.local",
      avatarUrl: null,
      status: "ACTIVE",
      emailVerified: true,
    },

    session: {
      publicId,
      expiresAt: "2030-01-01T00:00:00Z",
    },
  };
}

function setup(supported = true) {
  const store = createAuthStore();

  let remoteListener: AuthSyncListener | undefined;

  const publish = vi.fn((_event: AuthSyncEvent) => true);

  const start = vi.fn((listener: AuthSyncListener) => {
    if (supported) {
      remoteListener = listener;
    }

    return () => {
      remoteListener = undefined;
    };
  });

  const restore = vi.fn(
    async (
      _sessionId: string,
      _expectedState: AuthIdleState,
    ): Promise<AuthBootstrapResult> => "ignored",
  );

  const service = createAuthSyncService(
    store,
    {
      start,
      publish,
      isRunning: () => supported,
    },
    restore,
  );

  service.start();

  function emit(event: AuthSyncEvent): void {
    remoteListener?.(event);
  }

  function dispose(): void {
    service.stop();

    store.clearSession();
  }

  return {
    store,
    service,
    publish,
    restore,
    emit,
    dispose,
  };
}

describe("authentication sync service", () => {
  let context: ReturnType<typeof setup>;

  beforeEach(() => {
    context = setup();
  });

  afterEach(() => {
    context.dispose();
  });

  it("should publish local login", () => {
    context.store.setAuthenticated(createSession());

    expect(context.publish).toHaveBeenCalledWith({
      type: "login",
      sessionId,
    });
  });

  it("should not publish bootstrap as login", () => {
    const attempt = context.store.beginBootstrap();

    expect(attempt).not.toBeNull();

    context.store.completeBootstrap(attempt!, createSession());

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should not publish token refresh as login", () => {
    context.store.setAuthenticated(createSession());

    context.publish.mockClear();

    const attempt = context.store.beginRefresh();

    expect(attempt).not.toBeNull();

    context.store.completeRefresh(attempt!, {
      accessToken: "header.refreshed.signature",
      tokenType: "Bearer",
      expiresIn: 900,
    });

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should publish successful logout", () => {
    context.store.setAuthenticated(createSession());

    context.publish.mockClear();

    const attempt = context.store.beginLogout();

    expect(attempt).not.toBeNull();

    context.store.completeLogout(attempt!);

    expect(context.publish).toHaveBeenCalledWith({
      type: "logout",
      sessionId,
    });
  });

  it("should publish password reset", () => {
    context.store.clearSession("password-reset");

    expect(context.publish).toHaveBeenCalledWith({
      type: "password-reset",
    });
  });

  it("should restore an anonymous tab after remote login", () => {
    context.store.clearSession("manual");

    context.restore.mockImplementation(
      async (expectedSessionId, expectedState) => {
        if (context.store.getState() !== expectedState) {
          return "ignored";
        }

        const attempt = context.store.beginBootstrap();

        if (!attempt) {
          return "ignored";
        }

        context.store.completeBootstrap(
          attempt,
          createSession(expectedSessionId),
        );

        return "authenticated";
      },
    );

    context.emit({
      type: "login",
      sessionId,
    });

    expect(context.restore).toHaveBeenCalledTimes(1);

    expect(context.store.getState().status).toBe("authenticated");

    expect(context.store.getSession()?.response.session.publicId).toBe(
      sessionId,
    );

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should ignore remote login for the same session", () => {
    context.store.setAuthenticated(createSession());

    context.publish.mockClear();

    context.emit({
      type: "login",
      sessionId,
    });

    expect(context.restore).not.toHaveBeenCalled();

    expect(context.store.getState().status).toBe("authenticated");

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should clear a different session without switching accounts", () => {
    context.store.setAuthenticated(createSession());

    context.publish.mockClear();

    context.emit({
      type: "login",
      sessionId: otherSessionId,
    });

    expect(context.store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "remote-session-changed",
    });

    context.emit({
      type: "login",
      sessionId: otherSessionId,
    });

    expect(context.restore).not.toHaveBeenCalled();

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should clear session after matching remote logout", () => {
    context.store.setAuthenticated(createSession());

    context.publish.mockClear();

    context.emit({
      type: "logout",
      sessionId,
    });

    expect(context.store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "remote-logout",
    });

    expect(context.store.getAccessToken()).toBeNull();

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should ignore logout for an unrelated session", () => {
    context.store.setAuthenticated(createSession());

    context.publish.mockClear();

    context.emit({
      type: "logout",
      sessionId: otherSessionId,
    });

    expect(context.store.getState().status).toBe("authenticated");

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should clear session after remote password reset", () => {
    context.store.setAuthenticated(createSession());

    context.publish.mockClear();

    context.emit({
      type: "password-reset",
    });

    expect(context.store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "remote-password-reset",
    });

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should invalidate bootstrap after remote logout", () => {
    const attempt = context.store.beginBootstrap();

    expect(attempt).not.toBeNull();

    context.emit({
      type: "logout",
      sessionId,
    });

    expect(context.store.completeBootstrap(attempt!, createSession())).toBe(
      false,
    );

    expect(context.store.getState()).toEqual({
      status: "anonymous",
      session: null,
      reason: "remote-logout",
    });
  });

  it("should stop synchronization", () => {
    context.service.stop();

    context.store.setAuthenticated(createSession());

    context.emit({
      type: "logout",
      sessionId,
    });

    expect(context.service.isRunning()).toBe(false);

    expect(context.store.getState().status).toBe("authenticated");

    expect(context.publish).not.toHaveBeenCalled();
  });

  it("should support unavailable channel", () => {
    const unsupported = setup(false);

    try {
      unsupported.store.setAuthenticated(createSession());

      expect(unsupported.service.isRunning()).toBe(false);

      expect(unsupported.publish).not.toHaveBeenCalled();
    } finally {
      unsupported.dispose();
    }
  });
});
