import { ApiError } from "@/lib/http/api-error";

import { authApi } from "../api/auth.api";

import { authStore, type createAuthStore } from "../stores/auth.store";

import type { AuthRefreshingState } from "../types/auth-state.types";

type AuthStore = ReturnType<typeof createAuthStore>;

export type AuthRefreshApi = Pick<
  typeof authApi,
  "refresh" | "getCurrentUser" | "getSessions"
>;

export type AuthRefreshResult =
  | { status: "refreshed" }
  | { status: "invalid-session" }
  | {
      status: "temporary-failure";
      retryAfterSeconds: number | null;
    }
  | { status: "ignored" };

function isInvalidSession(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 401 &&
    (error.code === "INVALID_REFRESH_TOKEN" || error.code === "UNAUTHORIZED")
  );
}

function readRetryAfterSeconds(error: unknown): number | null {
  if (!(error instanceof ApiError) || error.status !== 429) {
    return null;
  }

  const retryAfter =
    "retryAfterSeconds" in error ? error.retryAfterSeconds : undefined;

  if (
    typeof retryAfter === "number" &&
    Number.isFinite(retryAfter) &&
    retryAfter > 0
  ) {
    return Math.ceil(retryAfter);
  }

  return 60;
}

export function createAuthRefresh(store: AuthStore, api: AuthRefreshApi) {
  let pendingRefresh: Promise<AuthRefreshResult> | null = null;

  async function runRefresh(
    attempt: AuthRefreshingState,
  ): Promise<AuthRefreshResult> {
    try {
      const refreshStartedAt = Date.now();

      const response = await api.refresh();

      if (store.getState() !== attempt) {
        return {
          status: "ignored",
        };
      }

      const [user, sessions] = await Promise.all([
        api.getCurrentUser(response.accessToken),

        api.getSessions(response.accessToken),
      ]);

      if (store.getState() !== attempt) {
        return {
          status: "ignored",
        };
      }

      const expectedUser = attempt.session.response.user;

      const expectedSession = attempt.session.response.session;

      const currentSessions = sessions.filter((session) => session.current);

      const [currentSession] = currentSessions;

      if (
        user.publicId !== expectedUser.publicId ||
        user.status !== "ACTIVE" ||
        !user.emailVerified ||
        currentSessions.length !== 1 ||
        !currentSession ||
        currentSession.publicId !== expectedSession.publicId ||
        currentSession.status !== "ACTIVE"
      ) {
        const updated = store.failRefresh(attempt, "invalid-session");

        return updated ? { status: "invalid-session" } : { status: "ignored" };
      }

      const expiresAt = refreshStartedAt + response.expiresIn * 1000;

      const remainingSeconds = Math.floor((expiresAt - Date.now()) / 1000);

      if (remainingSeconds <= 0) {
        throw new Error("Refreshed access token has expired");
      }

      const completed = store.completeRefresh(attempt, {
        accessToken: response.accessToken,

        tokenType: response.tokenType,

        expiresIn: remainingSeconds,
      });

      return completed ? { status: "refreshed" } : { status: "ignored" };
    } catch (error) {
      const invalidSession = isInvalidSession(error);

      const updated = store.failRefresh(
        attempt,

        invalidSession ? "invalid-session" : "temporary",
      );

      if (!updated) {
        return {
          status: "ignored",
        };
      }

      if (invalidSession) {
        return {
          status: "invalid-session",
        };
      }

      return {
        status: "temporary-failure",

        retryAfterSeconds: readRetryAfterSeconds(error),
      };
    }
  }

  function refresh(): Promise<AuthRefreshResult> {
    if (pendingRefresh) {
      return pendingRefresh;
    }

    const attempt = store.beginRefresh();

    if (!attempt) {
      return Promise.resolve({
        status: "ignored",
      });
    }

    const request = runRefresh(attempt).finally(() => {
      if (pendingRefresh === request) {
        pendingRefresh = null;
      }
    });

    pendingRefresh = request;

    return request;
  }

  function isRefreshing(): boolean {
    return pendingRefresh !== null;
  }

  return {
    refresh,
    isRefreshing,
  };
}

export const authRefreshService = createAuthRefresh(authStore, authApi);
