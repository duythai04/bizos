import { authStore, type createAuthStore } from "../stores/auth.store";

import type { AuthIdleState, AuthState } from "../types/auth-state.types";

import type { AuthSyncEvent } from "../types/auth-sync.types";

import {
  authSyncChannel,
  type createAuthSyncChannel,
} from "./auth-sync-channel";

import {
  authBootstrapService,
  type AuthBootstrapResult,
} from "./auth-bootstrap.service";

type AuthStore = ReturnType<typeof createAuthStore>;

type SyncChannel = Pick<
  ReturnType<typeof createAuthSyncChannel>,
  "start" | "publish" | "isRunning"
>;

type RestoreSession = (
  sessionId: string,
  expectedState: AuthIdleState,
) => Promise<AuthBootstrapResult>;

export function createAuthSyncService(
  store: AuthStore,
  channel: SyncChannel,
  restoreSession: RestoreSession,
) {
  let cleanup: (() => void) | undefined;

  function publishLocalChange(previous: AuthState, next: AuthState): void {
    if (next.status === "authenticated") {
      if (previous.status === "bootstrapping") {
        return;
      }

      const previousSessionId = previous.session?.response.session.publicId;

      const nextSessionId = next.session.response.session.publicId;

      if (previousSessionId !== nextSessionId) {
        channel.publish({
          type: "login",
          sessionId: nextSessionId,
        });
      }

      return;
    }

    if (next.status !== "anonymous") {
      return;
    }

    if (next.reason === "logout-all" && previous.session) {
      channel.publish({
        type: "logout-all",

        userId: previous.session.response.user.publicId,
      });

      return;
    }

    if (next.reason === "logout" && previous.session) {
      channel.publish({
        type: "logout",
        sessionId: previous.session.response.session.publicId,
      });

      return;
    }

    if (next.reason === "password-reset") {
      channel.publish({
        type: "password-reset",
      });
    }
  }

  function handleRemoteEvent(event: AuthSyncEvent): void {
    if (!cleanup) {
      return;
    }

    const state = store.getState();

    const currentSessionId = state.session?.response.session.publicId;

    if (event.type === "password-changed") {
      if (currentSessionId === event.sessionId) {
        store.clearSession("remote-password-changed");
      }

      return;
    }

    if (event.type === "logout-all") {
      const currentUserId = state.session?.response.user.publicId;

      if (currentUserId === event.userId) {
        store.clearSession("remote-logout");
      }

      return;
    }

    if (event.type === "logout") {
      if (state.session && currentSessionId !== event.sessionId) {
        return;
      }

      if (state.status !== "anonymous") {
        store.clearSession("remote-logout");
      }

      return;
    }

    if (event.type === "password-reset") {
      if (state.status !== "anonymous") {
        store.clearSession("remote-password-reset");
      }

      return;
    }

    if (currentSessionId === event.sessionId) {
      return;
    }

    if (state.session) {
      store.clearSession("remote-session-changed");

      return;
    }

    if (
      state.status === "anonymous" &&
      state.reason === "remote-session-changed"
    ) {
      return;
    }

    const expectedState = store.prepareSyncBootstrap();

    if (!expectedState) {
      return;
    }

    void restoreSession(event.sessionId, expectedState).catch(() => {
      if (store.getState() === expectedState) {
        store.clearSession("remote-session-changed");
      }
    });
  }

  function stop(): void {
    const dispose = cleanup;

    cleanup = undefined;

    dispose?.();
  }

  function start(): () => void {
    if (cleanup) {
      return () => {};
    }

    const stopChannel = channel.start(handleRemoteEvent);

    if (!channel.isRunning()) {
      stopChannel();

      return () => {};
    }

    let previousState = store.getState();

    const unsubscribeStore = store.subscribe(() => {
      const nextState = store.getState();

      const previous = previousState;

      previousState = nextState;

      publishLocalChange(previous, nextState);
    });

    const dispose = () => {
      unsubscribeStore();

      stopChannel();
    };

    cleanup = dispose;

    return () => {
      if (cleanup === dispose) {
        stop();
      }
    };
  }

  function isRunning(): boolean {
    return cleanup !== undefined;
  }

  return Object.freeze({
    start,
    stop,
    isRunning,
  });
}

export const authSyncService = createAuthSyncService(
  authStore,
  authSyncChannel,
  authBootstrapService.bootstrapForSession,
);
