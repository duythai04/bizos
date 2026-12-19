import { useSyncExternalStore } from "react";

import type { authApi } from "../api/auth.api";

type LoginResponse = Awaited<ReturnType<typeof authApi.login>>;

export interface LoginSession {
  response: LoginResponse;
  accessTokenExpiresAt: number;
}

let currentSession: LoginSession | null = null;

let expirationTimer: ReturnType<typeof setTimeout> | undefined;

const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getLoginSession(): LoginSession | null {
  return currentSession;
}

export function clearLoginSession(): void {
  if (expirationTimer !== undefined) {
    clearTimeout(expirationTimer);
    expirationTimer = undefined;
  }

  currentSession = null;

  notifyListeners();
}

export function setLoginSession(response: LoginResponse): void {
  if (expirationTimer !== undefined) {
    clearTimeout(expirationTimer);
  }

  const lifetimeMs = response.expiresIn * 1000;

  if (!Number.isFinite(lifetimeMs) || lifetimeMs <= 0) {
    throw new Error("Invalid access token expiration");
  }

  currentSession = {
    response,
    accessTokenExpiresAt: Date.now() + lifetimeMs,
  };

  expirationTimer = setTimeout(
    clearLoginSession,
    Math.min(lifetimeMs, 2_147_483_647),
  );

  notifyListeners();
}

export function useLoginSession(): LoginSession | null {
  return useSyncExternalStore(subscribe, getLoginSession, () => null);
}
