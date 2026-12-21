import { ApiError } from "@/lib/http/api-error";

import { authApi } from "../api/auth.api";

import { authStore, type createAuthStore } from "../stores/auth.store";

import type {
  AuthBootstrapState,
  AuthLoginResponse,
  AuthIdleState,
} from "../types/auth-state.types";

export type AuthBootstrapApi = Pick<
  typeof authApi,
  "refresh" | "getCurrentUser" | "getSessions"
>;

export type AuthBootstrapResult =
  | "authenticated"
  | "anonymous"
  | "unavailable"
  | "ignored";

type AuthStore = ReturnType<typeof createAuthStore>;

function isMissingSession(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 401 &&
    (error.code === "INVALID_REFRESH_TOKEN" || error.code === "UNAUTHORIZED")
  );
}

export function createAuthBootstrap(store: AuthStore, api: AuthBootstrapApi) {
  let pendingBootstrap: Promise<AuthBootstrapResult> | null = null;

  async function runBootstrap(
    attempt: AuthBootstrapState,
    expectedSessionId?: string,
  ): Promise<AuthBootstrapResult> {
    try {
      const refreshStartedAt = Date.now();

      const refreshResponse = await api.refresh();

      if (store.getState() !== attempt) {
        return "ignored";
      }

      const accessToken = refreshResponse.accessToken;

      const [user, sessions] = await Promise.all([
        api.getCurrentUser(accessToken),

        api.getSessions(accessToken),
      ]);

      if (store.getState() !== attempt) {
        return "ignored";
      }

      if (user.status !== "ACTIVE" || !user.emailVerified) {
        throw new Error("Invalid authenticated user");
      }

      const currentSessions = sessions.filter((session) => session.current);

      const [currentSession] = currentSessions;

      if (
        currentSessions.length !== 1 ||
        !currentSession ||
        currentSession.status !== "ACTIVE"
      ) {
        throw new Error("Invalid current authentication session");
      }

      if (
        expectedSessionId !== undefined &&
        currentSession.publicId !== expectedSessionId
      ) {
        const updated = store.failBootstrap(attempt, "anonymous");

        return updated ? "anonymous" : "ignored";
      }

      const expiresAt = refreshStartedAt + refreshResponse.expiresIn * 1000;

      const remainingSeconds = Math.floor((expiresAt - Date.now()) / 1000);

      if (remainingSeconds <= 0) {
        throw new Error("Access token expired during bootstrap");
      }

      const restoredSession: AuthLoginResponse = {
        accessToken,

        tokenType: refreshResponse.tokenType,

        expiresIn: remainingSeconds,

        user: {
          publicId: user.publicId,
          fullName: user.fullName,
          email: user.email,
          avatarUrl: user.avatarUrl,
          status: user.status,
          emailVerified: user.emailVerified,
        },

        session: {
          publicId: currentSession.publicId,
          expiresAt: currentSession.expiresAt,
        },
      };

      const completed = store.completeBootstrap(attempt, restoredSession);

      return completed ? "authenticated" : "ignored";
    } catch (error) {
      const failure = isMissingSession(error) ? "anonymous" : "unavailable";

      const updated = store.failBootstrap(attempt, failure);

      return updated ? failure : "ignored";
    }
  }

  function bootstrap(expectedSessionId?: string): Promise<AuthBootstrapResult> {
    if (pendingBootstrap) {
      return pendingBootstrap;
    }

    const attempt = store.beginBootstrap();

    if (!attempt) {
      return Promise.resolve("ignored");
    }

    const request = runBootstrap(attempt, expectedSessionId).finally(() => {
      if (pendingBootstrap === request) {
        pendingBootstrap = null;
      }
    });

    pendingBootstrap = request;

    return request;
  }

  async function bootstrapForSession(
    sessionId: string,
    expectedState: AuthIdleState,
  ): Promise<AuthBootstrapResult> {
    const pending = pendingBootstrap;

    if (pending) {
      await pending.catch(() => undefined);
    }

    if (store.getState() !== expectedState) {
      return "ignored";
    }

    return bootstrap(sessionId);
  }

  return {
    bootstrap,
    bootstrapForSession,
  };
}

export const authBootstrapService = createAuthBootstrap(authStore, authApi);

export function bootstrapAuth() {
  return authBootstrapService.bootstrap();
}
