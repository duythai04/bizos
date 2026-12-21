import type { HttpUnauthorizedRecovery } from "@/lib/http/http-auth-recovery";

import { AUTH_ENDPOINTS } from "../api/auth.endpoints";

import { authStore, type createAuthStore } from "../stores/auth.store";

import type { AuthSession } from "../types/auth-state.types";

import {
  authRefreshService,
  type AuthRefreshResult,
} from "./auth-refresh.service";

type AuthStore = ReturnType<typeof createAuthStore>;

type RefreshHandler = () => Promise<AuthRefreshResult>;

const RECOVERABLE_ENDPOINTS = new Set<string>([
  AUTH_ENDPOINTS.currentUser,
  AUTH_ENDPOINTS.sessions,
]);

function isSameSession(first: AuthSession, second: AuthSession): boolean {
  return (
    first.response.user.publicId === second.response.user.publicId &&
    first.response.session.publicId === second.response.session.publicId
  );
}

export function createAuthRecovery(store: AuthStore, refresh: RefreshHandler) {
  const attemptedSessions = new WeakSet<AuthSession>();

  const capture: HttpUnauthorizedRecovery = ({ url, accessToken }) => {
    if (!RECOVERABLE_ENDPOINTS.has(url)) {
      return null;
    }

    const initialState = store.getState();

    if (
      initialState.status !== "authenticated" &&
      initialState.status !== "refreshing"
    ) {
      return null;
    }

    const originalSession = initialState.session;

    if (originalSession.response.accessToken !== accessToken) {
      return null;
    }

    function readReplacement(): string | null {
      const state = store.getState();

      if (state.status !== "authenticated") {
        return null;
      }

      if (!isSameSession(originalSession, state.session)) {
        return null;
      }

      const token = store.getAccessToken();

      if (!token || token === accessToken) {
        return null;
      }

      return token;
    }

    async function recover(): Promise<string | null> {
      const state = store.getState();

      if (state.status !== "authenticated" && state.status !== "refreshing") {
        return null;
      }

      if (!isSameSession(originalSession, state.session)) {
        return null;
      }

      if (
        state.status === "authenticated" &&
        state.session.response.accessToken !== accessToken
      ) {
        return readReplacement();
      }

      if (
        state.status === "authenticated" &&
        attemptedSessions.has(state.session)
      ) {
        return null;
      }

      attemptedSessions.add(state.session);

      const result = await refresh();

      if (result.status !== "refreshed") {
        return null;
      }

      return readReplacement();
    }

    function canRetry(token: string): boolean {
      return readReplacement() === token;
    }

    return {
      recover,
      canRetry,
    };
  };

  return Object.freeze({
    capture,
  });
}

export const authRecoveryService = createAuthRecovery(
  authStore,
  authRefreshService.refresh,
);
