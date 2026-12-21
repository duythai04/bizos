import { useCallback, useEffect, useRef, useState } from "react";

import { authStore } from "../../stores/auth.store";

import { useAuthState } from "../../hooks/useAuthState";

import { sessionManagementService } from "../services/session-management.service";

import {
  getSessionIdentity,
  isSameSessionIdentity,
} from "../utils/session.utils";

import { getSessionManagementError } from "../utils/session-error.utils";

import type {
  SessionIdentity,
  SessionListSnapshot,
  SessionManagementError,
  SessionMutationState,
  SessionRevocationResult,
} from "../types/session-management.types";

type SessionRevokeService = Pick<
  typeof sessionManagementService,
  "revokeSession" | "isPending"
>;

interface OwnedError {
  identity: SessionIdentity;

  error: SessionManagementError;
}

const idleState: SessionMutationState = {
  status: "idle",
};

export function useRevokeSession(
  service: SessionRevokeService = sessionManagementService,
) {
  const authState = useAuthState();

  const identity = getSessionIdentity(authState);

  const userPublicId = identity?.userPublicId ?? null;

  const sessionPublicId = identity?.sessionPublicId ?? null;

  const pendingRequest = useRef<AbortController | null>(null);

  const [mutationState, setMutationState] =
    useState<SessionMutationState>(idleState);

  const [failure, setFailure] = useState<OwnedError | null>(null);

  useEffect(() => {
    setMutationState(idleState);

    setFailure(null);

    return () => {
      pendingRequest.current?.abort();
    };
  }, [userPublicId, sessionPublicId]);

  const clearError = useCallback(() => {
    setFailure(null);
  }, []);

  const revoke = useCallback(
    async (
      snapshot: SessionListSnapshot,

      targetPublicId: string,
    ): Promise<SessionRevocationResult> => {
      const currentState = authStore.getState();

      const currentIdentity = getSessionIdentity(currentState);

      if (!currentIdentity) {
        return {
          status: "no-session",
        };
      }

      if (
        currentState.status !== "authenticated" ||
        pendingRequest.current ||
        service.isPending()
      ) {
        return {
          status: "busy",
        };
      }

      if (!isSameSessionIdentity(snapshot.identity, currentIdentity)) {
        return {
          status: "session-changed",
        };
      }

      const controller = new AbortController();

      pendingRequest.current = controller;

      setFailure(null);

      setMutationState({
        status: "revoking",

        identity: currentIdentity,

        targetPublicId,
      });

      try {
        let result: SessionRevocationResult;

        try {
          result = await service.revokeSession(
            snapshot,

            targetPublicId,

            {
              signal: controller.signal,
            },
          );
        } catch (error) {
          result = {
            status: "failed",

            error: getSessionManagementError(
              error,

              true,
            ),
          };
        }

        if (
          !isSameSessionIdentity(
            currentIdentity,

            getSessionIdentity(authStore.getState()),
          )
        ) {
          return {
            status: "session-changed",
          };
        }

        if (
          controller.signal.aborted ||
          pendingRequest.current !== controller
        ) {
          return result;
        }

        if (result.status === "failed") {
          setFailure({
            identity: currentIdentity,

            error: result.error,
          });
        }

        return result;
      } finally {
        if (pendingRequest.current === controller) {
          pendingRequest.current = null;

          if (
            !controller.signal.aborted &&
            isSameSessionIdentity(
              currentIdentity,

              getSessionIdentity(authStore.getState()),
            )
          ) {
            setMutationState(idleState);
          }
        }
      }
    },

    [service],
  );

  const visibleMutationState =
    mutationState.status === "idle" ||
    isSameSessionIdentity(mutationState.identity, identity)
      ? mutationState
      : idleState;

  const visibleError =
    failure && isSameSessionIdentity(failure.identity, identity)
      ? failure.error
      : null;

  return {
    mutationState: visibleMutationState,

    revoke,

    clearError,

    isRevoking: visibleMutationState.status === "revoking",

    revokingPublicId:
      visibleMutationState.status === "revoking"
        ? visibleMutationState.targetPublicId
        : null,

    error: visibleError,
  };
}
