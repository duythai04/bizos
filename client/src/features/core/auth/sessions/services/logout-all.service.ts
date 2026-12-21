import { authApi } from "../../api/auth.api";

import { authStore, type createAuthStore } from "../../stores/auth.store";

import { authRefreshService } from "../../services/auth-refresh.service";

import { hasCrossTabAuthLock } from "../../services/auth-mutation-lock";

import { sessionManagementService } from "./session-management.service";

import {
  createUncertainSessionError,
  getSessionManagementError,
} from "../utils/session-error.utils";

import type { AuthLoggingOutState } from "../../types/auth-state.types";

import type {
  SessionLogoutAllResult,
  SessionManagementError,
} from "../types/session-management.types";

type AuthStore = ReturnType<typeof createAuthStore>;

type LogoutAllApi = Pick<typeof authApi, "logoutAll">;

type RevalidateSession = () => Promise<unknown>;

export function createLogoutAllService(
  store: AuthStore,

  api: LogoutAllApi,

  isSessionOperationPending: () => boolean = () => false,

  revalidateSession: RevalidateSession = () => Promise.resolve(),
) {
  let pending = false;

  async function restoreAfterFailure(
    attempt: AuthLoggingOutState,

    error: SessionManagementError,
  ): Promise<SessionLogoutAllResult> {
    const restored = store.failLogout(attempt);

    if (!restored) {
      return {
        status: "session-changed",
      };
    }

    if (
      (error.reason === "uncertain" || error.reason === "unauthorized") &&
      store.getState().status === "authenticated"
    ) {
      try {
        await revalidateSession();
      } catch {
        // preserve the original operation error
      }
    }

    return {
      status: "failed",

      error,
    };
  }

  async function logoutAll(): Promise<SessionLogoutAllResult> {
    if (pending || isSessionOperationPending()) {
      return {
        status: "busy",
      };
    }

    const state = store.getState();

    if (
      state.status === "refreshing" ||
      state.status === "bootstrapping" ||
      state.status === "logging-out"
    ) {
      return {
        status: "busy",
      };
    }

    if (state.status !== "authenticated") {
      return {
        status: "no-session",
      };
    }

    const accessToken = store.getAccessToken();

    if (!accessToken) {
      return {
        status: "no-session",
      };
    }

    const attempt = store.beginLogout();

    if (!attempt) {
      return {
        status: "busy",
      };
    }

    const controller = new AbortController();

    pending = true;

    const unsubscribe = store.subscribe(() => {
      if (store.getState() !== attempt) {
        controller.abort();
      }
    });

    try {
      if (store.getState() !== attempt) {
        return {
          status: "session-changed",
        };
      }

      const response = await api.logoutAll(
        accessToken,

        {
          signal: controller.signal,
        },
      );

      if (controller.signal.aborted || store.getState() !== attempt) {
        return {
          status: "session-changed",
        };
      }

      if (
        !Number.isSafeInteger(response.revokedSessions) ||
        response.revokedSessions <= 0
      ) {
        return await restoreAfterFailure(
          attempt,

          createUncertainSessionError(),
        );
      }

      const completed = store.completeLogout(
        attempt,

        "logout-all",
      );

      if (!completed) {
        return {
          status: "session-changed",
        };
      }

      return {
        status: "success",

        data: response,
      };
    } catch (error) {
      if (controller.signal.aborted || store.getState() !== attempt) {
        return {
          status: "session-changed",
        };
      }

      return await restoreAfterFailure(
        attempt,

        getSessionManagementError(
          error,

          true,
        ),
      );
    } finally {
      unsubscribe();

      pending = false;
    }
  }

  function isPending(): boolean {
    return pending;
  }

  return Object.freeze({
    logoutAll,

    isPending,
  });
}

export const logoutAllService = createLogoutAllService(
  authStore,

  authApi,

  sessionManagementService.isPending,

  async () => {
    if (hasCrossTabAuthLock()) {
      await authRefreshService.refresh();
    }
  },
);
