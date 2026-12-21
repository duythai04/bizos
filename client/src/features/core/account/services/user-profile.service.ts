import { ApiError } from "@/lib/http/api-error";

import { authApi } from "../../auth/api/auth.api";

import { authStore, type createAuthStore } from "../../auth/stores/auth.store";

import {
  getProfileIdentity,
  isSameProfileIdentity,
} from "../utils/profile-identity";

import { getProfileError } from "../utils/profile-error";

import type { ProfileLoadResult } from "../types/user-profile.types";

type AuthStore = ReturnType<typeof createAuthStore>;

export type UserProfileApi = Pick<typeof authApi, "getCurrentUser">;

interface ProfileRequestOptions {
  signal?: AbortSignal;
}

export function createUserProfileService(
  store: AuthStore,
  api: UserProfileApi,
) {
  async function loadProfile(
    options: ProfileRequestOptions = {},
  ): Promise<ProfileLoadResult> {
    if (options.signal?.aborted) {
      return {
        status: "cancelled",
      };
    }

    const initialState = store.getState();

    const identity = getProfileIdentity(initialState);

    const accessToken = store.getAccessToken();

    if (initialState.status !== "authenticated" || !identity || !accessToken) {
      return {
        status: "not-ready",
      };
    }

    const controller = new AbortController();

    let sessionChanged = false;

    function hasSessionChanged(): boolean {
      return !isSameProfileIdentity(
        identity,
        getProfileIdentity(store.getState()),
      );
    }

    function cancelRequest() {
      controller.abort();
    }

    options.signal?.addEventListener("abort", cancelRequest, { once: true });

    const unsubscribe = store.subscribe(() => {
      if (hasSessionChanged()) {
        sessionChanged = true;

        controller.abort();
      }
    });

    try {
      const profile = await api.getCurrentUser(accessToken, {
        signal: controller.signal,

        recoverUnauthorized: true,
      });

      if (sessionChanged || hasSessionChanged()) {
        return {
          status: "session-changed",
        };
      }

      if (controller.signal.aborted) {
        return {
          status: "cancelled",
        };
      }

      if (
        profile.publicId !== identity.userPublicId ||
        profile.status !== "ACTIVE" ||
        !profile.emailVerified
      ) {
        return {
          status: "failed",

          error: {
            kind: "invalid-response",

            message: "Thông tin tài khoản không hợp lệ. Vui lòng tải lại.",
          },
        };
      }

      return {
        status: "success",

        profile: Object.freeze({
          ...profile,
        }),
      };
    } catch (error) {
      if (sessionChanged || hasSessionChanged()) {
        return {
          status: "session-changed",
        };
      }

      if (
        controller.signal.aborted ||
        (error instanceof ApiError && error.isCancelled)
      ) {
        return {
          status: "cancelled",
        };
      }

      return {
        status: "failed",

        error: getProfileError(error),
      };
    } finally {
      unsubscribe();

      options.signal?.removeEventListener("abort", cancelRequest);
    }
  }

  return Object.freeze({
    loadProfile,
  });
}

export const userProfileService = createUserProfileService(authStore, authApi);
