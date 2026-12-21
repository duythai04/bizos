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
  SessionListResult,
  SessionListState,
} from "../types/session-management.types";

type SessionListService = Pick<
  typeof sessionManagementService,
  "loadSessions" | "isPending"
>;

interface PendingLoad {
  controller: AbortController;

  completion: Promise<SessionListResult> | null;
}

const idleState: SessionListState = {
  status: "idle",
};

function getListIdentity(state: SessionListState): SessionIdentity | null {
  switch (state.status) {
    case "idle":
      return null;

    case "loading":
    case "error":
      return state.identity;

    case "success":
      return state.snapshot.identity;
  }
}

export function useSessions(
  service: SessionListService = sessionManagementService,
) {
  const authState = useAuthState();

  const identity = getSessionIdentity(authState);

  const userPublicId = identity?.userPublicId ?? null;

  const sessionPublicId = identity?.sessionPublicId ?? null;

  const [state, setState] = useState<SessionListState>(idleState);

  const stateRef = useRef<SessionListState>(idleState);

  const pendingRequest = useRef<PendingLoad | null>(null);

  const publish = useCallback((nextState: SessionListState) => {
    stateRef.current = nextState;

    setState(nextState);
  }, []);

  const reload = useCallback(async (): Promise<SessionListResult> => {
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

    const controller = new AbortController();

    const previousState = stateRef.current;

    const request: PendingLoad = {
      controller,

      completion: null,
    };

    pendingRequest.current = request;

    publish({
      status: "loading",

      identity: currentIdentity,
    });

    async function execute(
      requestIdentity: SessionIdentity,
    ): Promise<SessionListResult> {
      let result: SessionListResult;

      try {
        result = await service.loadSessions({
          signal: controller.signal,
        });
      } catch (error) {
        result = {
          status: "failed",

          error: getSessionManagementError(error),
        };
      }

      const nextIdentity = getSessionIdentity(authStore.getState());

      if (!isSameSessionIdentity(requestIdentity, nextIdentity)) {
        return {
          status: "session-changed",
        };
      }

      if (controller.signal.aborted || pendingRequest.current !== request) {
        return {
          status: "cancelled",
        };
      }

      if (result.status === "success") {
        if (!isSameSessionIdentity(result.data.identity, requestIdentity)) {
          publish(idleState);

          return {
            status: "session-changed",
          };
        }

        publish({
          status: "success",

          snapshot: result.data,
        });

        return result;
      }

      if (result.status === "failed") {
        publish({
          status: "error",

          identity: requestIdentity,

          error: result.error,
        });

        return result;
      }

      const previousIdentity = getListIdentity(previousState);

      if (isSameSessionIdentity(previousIdentity, requestIdentity)) {
        publish(previousState);
      } else {
        publish(idleState);
      }

      return result;
    }

    const completion = execute(currentIdentity).finally(() => {
      if (pendingRequest.current === request) {
        pendingRequest.current = null;
      }
    });

    request.completion = completion;

    return completion;
  }, [publish, service]);

  useEffect(() => {
    publish(idleState);

    return () => {
      pendingRequest.current?.controller.abort();
    };
  }, [userPublicId, sessionPublicId, publish]);

  useEffect(() => {
    if (
      authState.status !== "authenticated" ||
      !userPublicId ||
      !sessionPublicId
    ) {
      return;
    }

    let disposed = false;

    async function initialize() {
      const previous = pendingRequest.current;

      if (previous?.controller.signal.aborted && previous.completion) {
        await previous.completion;
      }

      if (disposed || stateRef.current.status !== "idle") {
        return;
      }

      await reload();
    }

    void Promise.resolve().then(initialize);

    return () => {
      disposed = true;
    };
  }, [authState.status, userPublicId, sessionPublicId, reload]);

  const visibleState =
    state.status === "idle" ||
    isSameSessionIdentity(getListIdentity(state), identity)
      ? state
      : idleState;

  return {
    state: visibleState,

    sessions:
      visibleState.status === "success" ? visibleState.snapshot.sessions : [],

    snapshot: visibleState.status === "success" ? visibleState.snapshot : null,

    isLoading: visibleState.status === "loading",

    error: visibleState.status === "error" ? visibleState.error : null,

    reload,
  };
}
