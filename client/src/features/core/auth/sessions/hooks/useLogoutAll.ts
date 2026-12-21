import { useCallback, useEffect, useRef, useState } from "react";

import { authStore } from "../../stores/auth.store";

import { useAuthState } from "../../hooks/useAuthState";

import { logoutAllService } from "../services/logout-all.service";

import {
  createSessionError,
  getSessionManagementError,
} from "../utils/session-error.utils";

import type {
  SessionLogoutAllResult,
  SessionManagementError,
} from "../types/session-management.types";

type LogoutAllService = Pick<
  typeof logoutAllService,
  "logoutAll" | "isPending"
>;

export function useLogoutAll(service: LogoutAllService = logoutAllService) {
  const authState = useAuthState();

  const mountedRef = useRef(false);

  const pendingRef = useRef(false);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState<SessionManagementError | null>(null);

  const userPublicId = authState.session?.response.user.publicId;

  const sessionPublicId = authState.session?.response.session.publicId;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setError(null);
  }, [userPublicId, sessionPublicId]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const logoutAll = useCallback(async (): Promise<SessionLogoutAllResult> => {
    if (pendingRef.current || service.isPending()) {
      return {
        status: "busy",
      };
    }

    const original = authStore.getState().session;

    pendingRef.current = true;

    setSubmitting(true);

    setError(null);

    try {
      let result: SessionLogoutAllResult;

      try {
        result = await service.logoutAll();
      } catch (error) {
        result = {
          status: "failed",

          error: getSessionManagementError(
            error,

            true,
          ),
        };
      }

      const current = authStore.getState().session;

      const sameIdentity =
        original !== null &&
        current !== null &&
        original.response.user.publicId === current.response.user.publicId &&
        original.response.session.publicId ===
          current.response.session.publicId;

      if (!mountedRef.current) {
        return result;
      }

      if (result.status === "failed" && sameIdentity) {
        setError(result.error);
      }

      if (result.status === "busy" && sameIdentity) {
        setError(
          createSessionError(
            "unknown",

            "Đang xử lý phiên đăng nhập. Vui lòng thử lại sau.",
          ),
        );
      }

      return result;
    } finally {
      pendingRef.current = false;

      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  }, [service]);

  return {
    logoutAll,

    isLoggingOutAll: submitting,

    error,

    clearError,
  };
}
