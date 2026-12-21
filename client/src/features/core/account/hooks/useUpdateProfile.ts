import { useCallback, useEffect, useRef, useState } from "react";

import { authStore } from "@/features/core/auth/stores/auth.store";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { updateProfileService } from "../services/update-profile.service";

import {
  getProfileIdentity,
  isSameProfileIdentity,
} from "../utils/profile-identity";

import { createUpdateProfileError } from "../utils/update-profile-error";

import type { ProfileIdentity } from "../types/user-profile.types";

import type {
  UpdateProfileRequest,
  UpdateProfileResult,
} from "../types/update-profile.types";

type UpdateProfileService = Pick<typeof updateProfileService, "updateProfile">;

export type UpdateProfileState =
  | {
      readonly status: "idle";
    }
  | {
      readonly status: "submitting";
    }
  | UpdateProfileResult;

interface ProfileFeedback {
  readonly identity: ProfileIdentity;

  readonly state: UpdateProfileState;
}

const idleState: UpdateProfileState = {
  status: "idle",
};

export function useUpdateProfile(
  service: UpdateProfileService = updateProfileService,
) {
  const authState = useAuthState();

  const identity = getProfileIdentity(authState);

  const mounted = useRef(false);

  const pending = useRef(false);

  const blockedIdentity = useRef<ProfileIdentity | null>(null);

  const [feedback, setFeedback] = useState<ProfileFeedback | null>(null);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const state =
    feedback && isSameProfileIdentity(feedback.identity, identity)
      ? feedback.state
      : idleState;

  const isSubmitting = state.status === "submitting";

  const isReloadRequired =
    state.status === "failed" && state.error.outcome === "unknown";

  const canSubmit =
    authState.status === "authenticated" && !isSubmitting && !isReloadRequired;

  const error = state.status === "failed" ? state.error : null;

  const clearFeedback = useCallback(() => {
    if (
      pending.current ||
      isSameProfileIdentity(
        blockedIdentity.current,
        getProfileIdentity(authStore.getState()),
      )
    ) {
      return;
    }

    setFeedback(null);
  }, []);

  const submit = useCallback(
    async (
      request: UpdateProfileRequest,
    ): Promise<UpdateProfileResult | null> => {
      const currentState = authStore.getState();

      const currentIdentity = getProfileIdentity(currentState);

      if (
        currentState.status !== "authenticated" ||
        !currentIdentity ||
        !authStore.getAccessToken()
      ) {
        return {
          status: "not-ready",
        };
      }

      if (pending.current) {
        return {
          status: "busy",
        };
      }

      if (isSameProfileIdentity(blockedIdentity.current, currentIdentity)) {
        return null;
      }

      pending.current = true;

      setFeedback({
        identity: currentIdentity,

        state: {
          status: "submitting",
        },
      });

      let result: UpdateProfileResult;

      try {
        result = await service.updateProfile(request);
      } catch {
        result = {
          status: "failed",

          error: createUpdateProfileError(
            "unknown",

            "Không thể xác định kết quả cập nhật. Vui lòng tải lại hồ sơ.",

            "unknown",
          ),
        };
      } finally {
        pending.current = false;
      }

      if (
        !mounted.current ||
        !isSameProfileIdentity(
          currentIdentity,
          getProfileIdentity(authStore.getState()),
        )
      ) {
        return null;
      }

      if (result.status === "failed" && result.error.outcome === "unknown") {
        blockedIdentity.current = currentIdentity;
      }

      setFeedback({
        identity: currentIdentity,

        state: result,
      });

      return result;
    },

    [service],
  );

  return {
    state,

    error,

    isSubmitting,

    isReloadRequired,

    canSubmit,

    submit,

    clearFeedback,
  };
}
