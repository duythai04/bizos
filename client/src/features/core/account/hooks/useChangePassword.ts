import { useCallback, useEffect, useRef, useState } from "react";

import { authStore } from "@/features/core/auth/stores/auth.store";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { changePasswordService } from "../services/change-password.service";

import {
  getProfileIdentity,
  isSameProfileIdentity,
} from "../utils/profile-identity";

import { createChangePasswordError } from "../utils/change-password-error";

import type { ProfileIdentity } from "../types/user-profile.types";

import type {
  ChangePasswordRequest,
  ChangePasswordOptions,
  ChangePasswordResult,
  ChangePasswordError,
} from "../types/change-password.types";

type ChangePasswordService = Pick<
  typeof changePasswordService,
  "changePassword"
>;

export type ChangePasswordState =
  | {
      readonly status: "idle";
    }
  | {
      readonly status: "submitting";
    }
  | ChangePasswordResult;

interface PasswordFeedback {
  readonly identity: ProfileIdentity;

  readonly state: ChangePasswordState;
}

interface PasswordCooldown {
  readonly identity: ProfileIdentity;

  readonly retryAt: number;

  readonly error: ChangePasswordError;
}

const idleState: ChangePasswordState = {
  status: "idle",
};

export function useChangePassword(
  service: ChangePasswordService = changePasswordService,
) {
  const authState = useAuthState();

  const identity = getProfileIdentity(authState);

  const mounted = useRef(false);

  const pending = useRef(false);

  const cooldownRef = useRef<PasswordCooldown | null>(null);

  const [feedback, setFeedback] = useState<PasswordFeedback | null>(null);

  const [cooldown, setCooldown] = useState<PasswordCooldown | null>(null);

  const [clock, setClock] = useState(() => Date.now());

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

  const retryAt =
    cooldown && isSameProfileIdentity(cooldown.identity, identity)
      ? cooldown.retryAt
      : 0;

  const remainingSeconds = Math.max(
    0,

    Math.ceil((retryAt - clock) / 1000),
  );

  const isRateLimited = remainingSeconds > 0;

  useEffect(() => {
    if (!isRateLimited) {
      return;
    }

    const timer = setInterval(() => {
      setClock(Date.now());
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isRateLimited, retryAt]);

  const isSubmitting = state.status === "submitting";

  const error = state.status === "failed" ? state.error : null;

  const canSubmit =
    authState.status === "authenticated" &&
    !isSubmitting &&
    !isRateLimited &&
    state.status !== "success" &&
    error?.outcome !== "unknown";

  const requiresReauthentication =
    authState.status === "anonymous" &&
    (authState.reason === "password-changed" ||
      authState.reason === "password-change-uncertain" ||
      authState.reason === "remote-password-changed" ||
      authState.reason === "no-session");

  const clearFeedback = useCallback(() => {
    if (pending.current) {
      return;
    }

    const activeCooldown = cooldownRef.current;

    const currentIdentity = getProfileIdentity(authStore.getState());

    if (
      activeCooldown &&
      isSameProfileIdentity(
        activeCooldown.identity,

        currentIdentity,
      ) &&
      Date.now() < activeCooldown.retryAt
    ) {
      return;
    }

    setFeedback(null);
  }, []);

  const submit = useCallback(
    async (
      request: ChangePasswordRequest,

      options: ChangePasswordOptions = {},
    ): Promise<ChangePasswordResult> => {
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

      const activeCooldown = cooldownRef.current;

      if (
        activeCooldown &&
        isSameProfileIdentity(
          activeCooldown.identity,

          currentIdentity,
        ) &&
        Date.now() < activeCooldown.retryAt
      ) {
        return {
          status: "failed",

          error: {
            ...activeCooldown.error,

            retryAfterSeconds: Math.max(
              1,

              Math.ceil((activeCooldown.retryAt - Date.now()) / 1000),
            ),
          },
        };
      }

      pending.current = true;

      setFeedback({
        identity: currentIdentity,

        state: {
          status: "submitting",
        },
      });

      let result: ChangePasswordResult;

      try {
        result = await service.changePassword(
          request,

          options,
        );
      } catch {
        const session = authStore.getSession();

        if (
          session?.response.user.publicId === currentIdentity.userPublicId &&
          session.response.session.publicId === currentIdentity.sessionPublicId
        ) {
          authStore.clearSession("password-change-uncertain");
        }

        result = {
          status: "failed",

          error: createChangePasswordError(
            "unknown",

            "Không thể xác định kết quả đổi mật khẩu. Vui lòng đăng nhập lại.",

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
        return result;
      }

      if (
        result.status === "failed" &&
        result.error.kind === "rate-limit" &&
        result.error.retryAfterSeconds > 0
      ) {
        const now = Date.now();

        const nextCooldown: PasswordCooldown = {
          identity: currentIdentity,

          retryAt: now + result.error.retryAfterSeconds * 1000,

          error: result.error,
        };

        cooldownRef.current = nextCooldown;

        setClock(now);

        setCooldown(nextCooldown);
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

    isRateLimited,

    remainingSeconds,

    requiresReauthentication,

    canSubmit,

    submit,

    clearFeedback,
  };
}
