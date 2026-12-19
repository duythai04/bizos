import { useEffect, useRef, useState } from "react";

import { authApi } from "../api/auth.api";

import { authStore } from "../stores/auth.store";

import type { AuthLoggingOutState } from "../types/auth-state.types";

import { getLogoutError } from "../utils/logout-error";

export type LogoutOutcome =
  | "success"
  | "failed"
  | "cancelled"
  | "busy"
  | "no-session"
  | "session-changed";

interface PendingLogout {
  controller: AbortController;
  attempt: AuthLoggingOutState;
}

export function useLogout() {
  const pendingRequest = useRef<PendingLogout | null>(null);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      const pending = pendingRequest.current;

      if (pending) {
        pending.controller.abort();

        authStore.failLogout(pending.attempt);
      }
    };
  }, []);

  function clearError(): void {
    setErrorMessage(null);
  }

  async function logout(): Promise<LogoutOutcome> {
    if (pendingRequest.current) {
      return "busy";
    }

    const status = authStore.getState().status;

    if (status === "refreshing" || status === "logging-out") {
      setErrorMessage("Đang xử lý phiên đăng nhập. Vui lòng thử lại sau.");

      return "busy";
    }

    const accessToken = authStore.getAccessToken();

    if (!accessToken) {
      setErrorMessage("Không có phiên đăng nhập hợp lệ để đăng xuất.");

      return "no-session";
    }

    const attempt = authStore.beginLogout();

    if (!attempt) {
      return "busy";
    }

    const controller = new AbortController();

    const pending: PendingLogout = {
      controller,
      attempt,
    };

    pendingRequest.current = pending;

    setIsLoggingOut(true);

    setErrorMessage(null);

    try {
      await authApi.logout(accessToken, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        authStore.failLogout(attempt);

        return "cancelled";
      }

      const completed = authStore.completeLogout(attempt);

      return completed ? "success" : "session-changed";
    } catch (error) {
      const updated = authStore.failLogout(attempt);

      if (controller.signal.aborted) {
        return "cancelled";
      }

      if (!updated) {
        return "session-changed";
      }

      setErrorMessage(getLogoutError(error));

      return "failed";
    } finally {
      if (pendingRequest.current === pending) {
        pendingRequest.current = null;

        if (!controller.signal.aborted) {
          setIsLoggingOut(false);
        }
      }
    }
  }

  return {
    logout,
    isLoggingOut,
    errorMessage,
    clearError,
  };
}
