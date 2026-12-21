import { httpClient } from "@/lib/http/http-client";

import {
  authStore,
  type createAuthStore,
} from "@/features/core/auth/stores/auth.store";

import { withAuthMutationLock } from "@/features/core/auth/services/auth-mutation-lock";

import { accountApi } from "../api/account.api";

import { updateProfileRequestSchema } from "../schemas/update-profile.schema";

import {
  getProfileIdentity,
  isSameProfileIdentity,
} from "../utils/profile-identity";

import {
  createUpdateProfileError,
  getUpdateProfileError,
} from "../utils/update-profile-error";

import type {
  UpdateProfileFieldErrors,
  UpdateProfileOptions,
  UpdateProfileRequest,
  UpdateProfileResult,
} from "../types/update-profile.types";

type AuthStore = ReturnType<typeof createAuthStore>;

type UpdateProfileApi = Pick<typeof accountApi, "updateProfile">;

export interface UpdateProfileDependencies {
  runExclusive: typeof withAuthMutationLock;

  invalidateCsrfToken: () => void;
}

const defaultDependencies: UpdateProfileDependencies = {
  runExclusive: withAuthMutationLock,

  invalidateCsrfToken: httpClient.invalidateCsrfToken,
};

export function createUpdateProfileService(
  store: AuthStore,

  api: UpdateProfileApi,

  dependencies: UpdateProfileDependencies = defaultDependencies,
) {
  let pending = false;

  function isUpdating(): boolean {
    return pending;
  }

  async function updateProfile(
    request: UpdateProfileRequest,

    options: UpdateProfileOptions = {},
  ): Promise<UpdateProfileResult> {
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

    const parsed = updateProfileRequestSchema.safeParse(request);

    if (!parsed.success) {
      const fieldErrors: UpdateProfileFieldErrors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (field === "fullName" || field === "phoneNumber") {
          if (!fieldErrors[field]) {
            fieldErrors[field] = issue.message;
          }
        }
      }

      return {
        status: "failed",

        error: createUpdateProfileError(
          "validation",

          "Thông tin cập nhật chưa hợp lệ.",

          "rejected",

          fieldErrors,
        ),
      };
    }

    const controller = new AbortController();

    let sessionChanged = false;

    let dispatched = false;

    pending = true;

    const cancel = () => {
      controller.abort();
    };

    options.signal?.addEventListener("abort", cancel, { once: true });

    const unsubscribe = store.subscribe(() => {
      const currentIdentity = getProfileIdentity(store.getState());

      if (!isSameProfileIdentity(identity, currentIdentity)) {
        sessionChanged = true;

        controller.abort();
      }
    });

    try {
      return await dependencies.runExclusive<UpdateProfileResult>(
        async () => {
          const state = store.getState();

          if (
            sessionChanged ||
            !isSameProfileIdentity(identity, getProfileIdentity(state))
          ) {
            return {
              status: "session-changed",
            };
          }

          if (controller.signal.aborted) {
            return {
              status: "cancelled",
            };
          }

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

          const response = await api.updateProfile(
            parsed.data,

            accessToken,

            {
              signal: controller.signal,
            },
          );

          if (
            sessionChanged ||
            !isSameProfileIdentity(
              identity,
              getProfileIdentity(store.getState()),
            )
          ) {
            return {
              status: "session-changed",
            };
          }

          if (
            response.publicId !== identity.userPublicId ||
            response.status !== "ACTIVE" ||
            !response.emailVerified ||
            response.fullName !== parsed.data.fullName ||
            response.phoneNumber !== parsed.data.phoneNumber
          ) {
            return {
              status: "failed",

              error: createUpdateProfileError(
                "invalid-response",

                "Phản hồi cập nhật hồ sơ không hợp lệ.",

                "unknown",
              ),
            };
          }

          const synchronized = store.updateAuthenticatedUser({
            userPublicId: identity.userPublicId,

            sessionPublicId: identity.sessionPublicId,

            fullName: response.fullName,
          });

          if (!synchronized) {
            return {
              status: "session-changed",
            };
          }

          return {
            status: "success",

            profile: Object.freeze({
              ...response,
            }),
          };
        },

        controller.signal,
      );
    } catch (error) {
      if (
        sessionChanged ||
        !isSameProfileIdentity(identity, getProfileIdentity(store.getState()))
      ) {
        return {
          status: "session-changed",
        };
      }

      if (controller.signal.aborted) {
        if (!dispatched) {
          return {
            status: "cancelled",
          };
        }

        return {
          status: "failed",

          error: createUpdateProfileError(
            "cancelled",

            "Yêu cầu bị gián đoạn. Vui lòng tải lại hồ sơ.",

            "unknown",
          ),
        };
      }

      return {
        status: "failed",

        error: getUpdateProfileError(error),
      };
    } finally {
      unsubscribe();

      options.signal?.removeEventListener("abort", cancel);

      pending = false;
    }
  }

  return Object.freeze({
    updateProfile,

    isUpdating,
  });
}

export const updateProfileService = createUpdateProfileService(
  authStore,

  accountApi,
);
