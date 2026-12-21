import { useCallback, useEffect, useRef, useState } from "react";

import { useAuthState } from "../../auth/hooks/useAuthState";

import { authStore } from "../../auth/stores/auth.store";

import { userProfileService } from "../services/user-profile.service";

import {
  getProfileIdentity,
  isSameProfileIdentity,
} from "../utils/profile-identity";

import { getProfileError } from "../utils/profile-error";

import type {
  ProfileIdentity,
  UserProfile,
  UserProfileState,
} from "../types/user-profile.types";

type UserProfileService = Pick<typeof userProfileService, "loadProfile">;

interface PendingProfileRequest {
  readonly identity: ProfileIdentity;

  readonly controller: AbortController;

  readonly promise: Promise<void>;
}

const idleState: UserProfileState = {
  status: "idle",
};

export function useUserProfile(
  service: UserProfileService = userProfileService,
) {
  const authState = useAuthState();

  const identity = getProfileIdentity(authState);

  const userPublicId = identity?.userPublicId;

  const sessionPublicId = identity?.sessionPublicId;

  const [state, setState] = useState<UserProfileState>(idleState);

  const pendingRequest = useRef<PendingProfileRequest | null>(null);

  const initializedIdentity = useRef<ProfileIdentity | null>(null);

  const reload = useCallback((): Promise<void> => {
    const currentState = authStore.getState();

    const currentIdentity = getProfileIdentity(currentState);

    if (currentState.status !== "authenticated" || !currentIdentity) {
      return Promise.resolve();
    }

    const pending = pendingRequest.current;

    if (
      pending &&
      !pending.controller.signal.aborted &&
      isSameProfileIdentity(pending.identity, currentIdentity)
    ) {
      return pending.promise;
    }

    pending?.controller.abort();

    const controller = new AbortController();

    initializedIdentity.current = currentIdentity;

    setState({
      status: "loading",

      identity: currentIdentity,
    });

    function canPublish(): boolean {
      return (
        !controller.signal.aborted &&
        pendingRequest.current?.controller === controller &&
        isSameProfileIdentity(
          currentIdentity,
          getProfileIdentity(authStore.getState()),
        )
      );
    }

    const promise = Promise.resolve()
      .then(() =>
        service.loadProfile({
          signal: controller.signal,
        }),
      )
      .then((result) => {
        if (!canPublish()) {
          return;
        }

        if (result.status === "success") {
          setState({
            status: "success",

            identity: currentIdentity,

            profile: result.profile,
          });

          return;
        }

        if (result.status === "failed") {
          setState({
            status: "error",

            identity: currentIdentity,

            error: result.error,
          });

          return;
        }

        setState({
          status: "error",

          identity: currentIdentity,

          error: {
            kind: "unknown",

            message: "Không thể hoàn tất tải hồ sơ. Vui lòng thử lại.",
          },
        });
      })
      .catch((error: unknown) => {
        if (canPublish()) {
          setState({
            status: "error",

            identity: currentIdentity,

            error: getProfileError(error),
          });
        }
      })
      .finally(() => {
        if (pendingRequest.current?.controller === controller) {
          pendingRequest.current = null;
        }
      });

    pendingRequest.current = {
      identity: currentIdentity,

      controller,

      promise,
    };

    return promise;
  }, [service]);

  const acceptUpdatedProfile = useCallback(
    (
      expectedIdentity: ProfileIdentity,

      updatedProfile: UserProfile,
    ): boolean => {
      const currentIdentity = getProfileIdentity(authStore.getState());

      if (!isSameProfileIdentity(expectedIdentity, currentIdentity)) {
        return false;
      }

      if (
        updatedProfile.publicId !== expectedIdentity.userPublicId ||
        updatedProfile.status !== "ACTIVE" ||
        !updatedProfile.emailVerified
      ) {
        return false;
      }

      pendingRequest.current?.controller.abort();

      pendingRequest.current = null;

      initializedIdentity.current = expectedIdentity;

      setState({
        status: "success",

        identity: expectedIdentity,

        profile: Object.freeze({
          ...updatedProfile,
        }),
      });

      return true;
    },

    [],
  );

  useEffect(() => {
    return () => {
      pendingRequest.current?.controller.abort();

      pendingRequest.current = null;

      initializedIdentity.current = null;
    };
  }, [userPublicId, sessionPublicId, service]);

  useEffect(() => {
    if (
      authState.status !== "authenticated" ||
      !userPublicId ||
      !sessionPublicId
    ) {
      return;
    }

    const currentIdentity = {
      userPublicId,

      sessionPublicId,
    };

    if (!isSameProfileIdentity(initializedIdentity.current, currentIdentity)) {
      void reload();
    }
  }, [authState.status, userPublicId, sessionPublicId, reload]);

  const visibleState =
    state.status !== "idle" && isSameProfileIdentity(state.identity, identity)
      ? state
      : idleState;

  const profile =
    visibleState.status === "success" ? visibleState.profile : null;

  const error = visibleState.status === "error" ? visibleState.error : null;

  return {
    state: visibleState,

    profile,

    error,

    isLoading: visibleState.status === "loading",

    canReload:
      authState.status === "authenticated" &&
      identity !== null &&
      visibleState.status !== "loading",

    reload,

    acceptUpdatedProfile,
  };
}
