import { authApi } from "../../api/auth.api";

import { authStore, type createAuthStore } from "../../stores/auth.store";

import {
  createSessionError,
  createUncertainSessionError,
  getSessionManagementError,
  isSessionRequestCancelled,
} from "../utils/session-error.utils";

import {
  getSessionIdentity,
  hasValidCurrentSession,
  isSameSessionIdentity,
} from "../utils/session.utils";

import type {
  SessionIdentity,
  SessionListSnapshot,
  SessionListResult,
  SessionRevocationResult,
  SessionOperationResult,
  SessionManagementError,
} from "../types/session-management.types";

import type { SessionRevocationResponse } from "../../types";

type AuthStore = ReturnType<typeof createAuthStore>;

export type SessionManagementApi = Pick<
  typeof authApi,
  "getSessions" | "revokeSession"
>;

export interface SessionRequestOptions {
  signal?: AbortSignal;
}

interface SessionRequestContext {
  identity: SessionIdentity;

  accessToken: string;

  signal: AbortSignal;
}

type SessionOperation<T> = (
  context: SessionRequestContext,
) => Promise<SessionOperationResult<T>>;

function failure(error: SessionManagementError) {
  return {
    status: "failed",

    error,
  } as const;
}

export function createSessionManagementService(
  store: AuthStore,

  api: SessionManagementApi,
) {
  let pending = false;

  async function runOperation<T>(
    operation: SessionOperation<T>,

    options: SessionRequestOptions,

    mutation: boolean,
  ): Promise<SessionOperationResult<T>> {
    if (options.signal?.aborted) {
      return {
        status: "cancelled",
      };
    }

    if (pending) {
      return {
        status: "busy",
      };
    }

    const state = store.getState();

    if (
      state.status === "bootstrapping" ||
      state.status === "refreshing" ||
      state.status === "logging-out"
    ) {
      return {
        status: "busy",
      };
    }

    const identity = getSessionIdentity(state);

    const accessToken = store.getAccessToken();

    if (!identity || !accessToken) {
      return {
        status: "no-session",
      };
    }

    const controller = new AbortController();

    let identityChanged = false;

    pending = true;

    const abort = () => {
      controller.abort();
    };

    options.signal?.addEventListener("abort", abort, { once: true });

    const unsubscribe = store.subscribe(() => {
      const nextIdentity = getSessionIdentity(store.getState());

      if (!isSameSessionIdentity(identity, nextIdentity)) {
        identityChanged = true;

        controller.abort();
      }
    });

    try {
      const result = await operation({
        identity,

        accessToken,

        signal: controller.signal,
      });

      if (identityChanged) {
        return {
          status: "session-changed",
        };
      }

      if (controller.signal.aborted) {
        return mutation
          ? failure(createUncertainSessionError())
          : { status: "cancelled" };
      }

      return result;
    } catch (error) {
      if (identityChanged) {
        return {
          status: "session-changed",
        };
      }

      if (controller.signal.aborted || isSessionRequestCancelled(error)) {
        return mutation
          ? failure(createUncertainSessionError())
          : { status: "cancelled" };
      }

      return failure(getSessionManagementError(error, mutation));
    } finally {
      unsubscribe();

      options.signal?.removeEventListener("abort", abort);

      pending = false;
    }
  }

  function loadSessions(
    options: SessionRequestOptions = {},
  ): Promise<SessionListResult> {
    return runOperation<SessionListSnapshot>(
      async ({ identity, accessToken, signal }) => {
        const sessions = await api.getSessions(accessToken, {
          signal,

          recoverUnauthorized: true,
        });

        if (!hasValidCurrentSession(sessions, identity)) {
          return failure(
            createSessionError(
              "invalid-response",
              "Danh sách phiên đăng nhập không nhất quán với phiên hiện tại.",
            ),
          );
        }

        const snapshot: SessionListSnapshot = Object.freeze({
          identity: Object.freeze({
            ...identity,
          }),

          sessions: Object.freeze(
            sessions.map((session) =>
              Object.freeze({
                ...session,
              }),
            ),
          ),
        });

        return {
          status: "success",

          data: snapshot,
        };
      },

      options,

      false,
    );
  }

  function revokeSession(
    snapshot: SessionListSnapshot,

    targetPublicId: string,

    options: SessionRequestOptions = {},
  ): Promise<SessionRevocationResult> {
    return runOperation<SessionRevocationResponse>(
      async ({
        identity,
        accessToken,
        signal,
      }): Promise<SessionRevocationResult> => {
        if (!isSameSessionIdentity(snapshot.identity, identity)) {
          return {
            status: "session-changed",
          };
        }

        if (!hasValidCurrentSession(snapshot.sessions, identity)) {
          return failure(
            createSessionError(
              "invalid-response",
              "Danh sách phiên không hợp lệ. Vui lòng tải lại.",
            ),
          );
        }

        if (targetPublicId === identity.sessionPublicId) {
          return failure(
            createSessionError(
              "current-session",
              "Hãy sử dụng chức năng đăng xuất cho phiên hiện tại.",
            ),
          );
        }

        const target = snapshot.sessions.find(
          (session) => session.publicId === targetPublicId,
        );

        if (!target) {
          return failure(
            createSessionError("not-found", "Không tìm thấy phiên đăng nhập."),
          );
        }

        if (target.status !== "ACTIVE") {
          return failure(
            createSessionError(
              "invalid-session",
              "Phiên đăng nhập không còn hoạt động.",
            ),
          );
        }

        const response = await api.revokeSession(
          targetPublicId,

          accessToken,

          {
            signal,
          },
        );

        if (
          response.publicId !== targetPublicId ||
          !response.revoked ||
          response.current
        ) {
          return failure(createUncertainSessionError());
        }

        return {
          status: "success",

          data: response,
        };
      },

      options,

      true,
    );
  }

  function isPending(): boolean {
    return pending;
  }

  return Object.freeze({
    loadSessions,

    revokeSession,

    isPending,
  });
}

export const sessionManagementService = createSessionManagementService(
  authStore,

  authApi,
);
