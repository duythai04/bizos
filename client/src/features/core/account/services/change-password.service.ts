import { httpClient } from "@/lib/http/http-client";

import {
  authStore,
  type createAuthStore,
} from "@/features/core/auth/stores/auth.store";

import { withAuthMutationLock } from "@/features/core/auth/services/auth-mutation-lock";

import { authSyncChannel } from "@/features/core/auth/services/auth-sync-channel";

import type { AuthSyncEvent } from "@/features/core/auth/types/auth-sync.types";

import { changePasswordApi } from "../api/change-password.api";

import { changePasswordRequestSchema } from "../schemas/change-password.schema";

import { parseChangePasswordResponse } from "../schemas/change-password-response.schema";

import { getProfileIdentity } from "../utils/profile-identity";

import {
  createChangePasswordError,
  getChangePasswordError,
} from "../utils/change-password-error";

import type {
  ChangePasswordRequest,
  ChangePasswordOptions,
  ChangePasswordResult,
  ChangePasswordFieldErrors,
} from "../types/change-password.types";

type AuthStore = ReturnType<typeof createAuthStore>;

type ChangePasswordApi = Pick<typeof changePasswordApi, "changePassword">;

export interface ChangePasswordDependencies {
  runExclusive: typeof withAuthMutationLock;

  invalidateCsrfToken: () => void;

  publish: (event: AuthSyncEvent) => boolean;
}

const defaultDependencies: ChangePasswordDependencies = {
  runExclusive: withAuthMutationLock,

  invalidateCsrfToken: httpClient.invalidateCsrfToken,

  publish: authSyncChannel.publish,
};

export function createChangePasswordService(
  store: AuthStore,

  api: ChangePasswordApi,

  dependencies: ChangePasswordDependencies = defaultDependencies,
) {
  let pending = false;

  function isChanging(): boolean {
    return pending;
  }

  async function changePassword(
    request: ChangePasswordRequest,

    options: ChangePasswordOptions = {},
  ): Promise<ChangePasswordResult> {
    if (pending) {
      return {
        status: "busy",
      };
    }

    if (options.signal?.aborted) {
      return {
        status: "cancelled",
      };
    }

    const initialState = store.getState();

    if (initialState.status !== "authenticated" || !store.getAccessToken()) {
      return {
        status: "not-ready",
      };
    }

    const identity = getProfileIdentity(initialState);

    if (!identity) {
      return {
        status: "not-ready",
      };
    }

    const parsed = changePasswordRequestSchema.safeParse(request);

    if (!parsed.success) {
      const fieldErrors: ChangePasswordFieldErrors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (
          field === "currentPassword" ||
          field === "newPassword" ||
          field === "confirmPassword"
        ) {
          if (!fieldErrors[field]) {
            fieldErrors[field] = issue.message;
          }
        }
      }

      return {
        status: "failed",

        error: createChangePasswordError(
          "validation",

          "Thông tin mật khẩu chưa hợp lệ.",

          "rejected",

          fieldErrors,
        ),
      };
    }

    function matchesSession(): boolean {
      const session = store.getSession();

      return (
        session !== null &&
        session.response.user.publicId === identity!.userPublicId &&
        session.response.session.publicId === identity!.sessionPublicId
      );
    }

    function handleDispatchedError(error: unknown): ChangePasswordResult {
      if (!matchesSession()) {
        return {
          status: "session-changed",
        };
      }

      const normalized = getChangePasswordError(error);

      if (normalized.outcome === "unknown") {
        store.clearSession("password-change-uncertain");
      } else if (normalized.kind === "unauthorized") {
        store.clearSession("no-session");
      }

      return {
        status: "failed",

        error: normalized,
      };
    }

    const controller = new AbortController();

    let dispatched = false;

    let sessionChanged = false;

    pending = true;

    const cancel = () => {
      controller.abort();
    };

    options.signal?.addEventListener(
      "abort",

      cancel,

      {
        once: true,
      },
    );

    if (options.signal?.aborted) {
      controller.abort();
    }

    const unsubscribe = store.subscribe(() => {
      if (!dispatched && !matchesSession()) {
        sessionChanged = true;

        controller.abort();
      }
    });

    try {
      return await dependencies.runExclusive<ChangePasswordResult>(
        async () => {
          if (sessionChanged || !matchesSession()) {
            return {
              status: "session-changed",
            };
          }

          if (controller.signal.aborted) {
            return {
              status: "cancelled",
            };
          }

          const state = store.getState();

          if (state.status !== "authenticated") {
            return {
              status: "not-ready",
            };
          }

          const accessToken = store.getAccessToken();

          if (!accessToken) {
            return {
              status: "not-ready",
            };
          }

          dependencies.invalidateCsrfToken();

          dispatched = true;

          try {
            const response = parseChangePasswordResponse(
              await api.changePassword(
                parsed.data,

                accessToken,

                {
                  signal: controller.signal,
                },
              ),
            );

            const sameSession = matchesSession();

            if (sameSession) {
              store.clearSession("password-changed");
            }

            try {
              dependencies.publish({
                type: "password-changed",

                sessionId: identity.sessionPublicId,
              });
            } catch {
              // confirmed backend result remains valid
            }

            if (!sameSession) {
              return {
                status: "session-changed",
              };
            }

            return {
              status: "success",

              data: response,
            };
          } catch (error) {
            return handleDispatchedError(error);
          }
        },

        controller.signal,
      );
    } catch (error) {
      if (dispatched) {
        return handleDispatchedError(error);
      }

      if (sessionChanged || !matchesSession()) {
        return {
          status: "session-changed",
        };
      }

      if (controller.signal.aborted) {
        return {
          status: "cancelled",
        };
      }

      return {
        status: "failed",

        error: createChangePasswordError(
          "unknown",

          "Không thể chuẩn bị yêu cầu đổi mật khẩu. Vui lòng thử lại.",
        ),
      };
    } finally {
      unsubscribe();

      options.signal?.removeEventListener(
        "abort",

        cancel,
      );

      pending = false;
    }
  }

  return Object.freeze({
    changePassword,

    isChanging,
  });
}

export const changePasswordService = createChangePasswordService(
  authStore,

  changePasswordApi,
);
