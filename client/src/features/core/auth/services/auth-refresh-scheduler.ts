import { authStore, type createAuthStore } from "../stores/auth.store";

import type { AuthSession } from "../types/auth-state.types";

import {
  authRefreshService,
  type AuthRefreshResult,
} from "./auth-refresh.service";

const REFRESH_LEAD_MS = 60_000;

const MAX_TIMER_DELAY = 2_147_483_647;

type AuthStore = ReturnType<typeof createAuthStore>;

type RefreshHandler = () => Promise<AuthRefreshResult>;

export function calculateRefreshAt(session: AuthSession): number {
  const lifetimeMs = session.response.expiresIn * 1000;

  const leadMs = Math.min(
    REFRESH_LEAD_MS,
    Math.max(1, Math.floor(lifetimeMs / 2)),
  );

  return session.accessTokenExpiresAt - leadMs;
}

export function createAuthRefreshScheduler(
  store: AuthStore,
  refresh: RefreshHandler,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  let unsubscribe: (() => void) | undefined;

  let attemptedSession: AuthSession | null = null;

  function clearTimer(): void {
    if (timer !== undefined) {
      clearTimeout(timer);

      timer = undefined;
    }
  }

  function schedule(): void {
    clearTimer();

    if (!unsubscribe) {
      return;
    }

    const state = store.getState();

    if (state.status === "refreshing") {
      attemptedSession = state.session;

      return;
    }

    if (state.status !== "authenticated") {
      if (!state.session) {
        attemptedSession = null;
      }

      return;
    }

    const session = state.session;

    if (session === attemptedSession) {
      return;
    }

    const refreshAt = calculateRefreshAt(session);

    const delay = Math.max(0, refreshAt - Date.now());

    const scheduledTimer = setTimeout(
      () => {
        if (timer !== scheduledTimer) {
          return;
        }

        timer = undefined;

        const current = store.getState();

        if (
          !unsubscribe ||
          current.status !== "authenticated" ||
          current.session !== session
        ) {
          return;
        }

        if (Date.now() < refreshAt) {
          schedule();

          return;
        }

        attemptedSession = session;

        void refresh().catch(() => {
          // a failed refresh must not create a retry loop
        });
      },
      Math.min(delay, MAX_TIMER_DELAY),
    );

    timer = scheduledTimer;
  }

  function stop(): void {
    clearTimer();

    if (unsubscribe) {
      unsubscribe();

      unsubscribe = undefined;
    }
  }

  function start(): () => void {
    if (!unsubscribe) {
      unsubscribe = store.subscribe(schedule);

      schedule();
    }

    return stop;
  }

  function isRunning(): boolean {
    return unsubscribe !== undefined;
  }

  return {
    start,
    stop,
    isRunning,
  };
}

export const authRefreshScheduler = createAuthRefreshScheduler(
  authStore,
  authRefreshService.refresh,
);
