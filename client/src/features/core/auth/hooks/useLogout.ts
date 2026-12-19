import { useEffect, useRef, useState } from "react";

import { authApi } from "../api/auth.api";

import { authStore } from "../stores/auth.store";

import { getLogoutError } from "../utils/logout-error";

export type LogoutOutcome =
  | "success"
  | "failed"
  | "cancelled"
  | "busy"
  | "no-session"
  | "session-changed";

export function useLogout() {
  const pendingRequest = useRef<AbortController | null>(null);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      pendingRequest.current?.abort();
    };
  }, []);

  function clearError(): void {
    setErrorMessage(null);
  }

  async function logout(): Promise<LogoutOutcome> {
    if (pendingRequest.current) {
      return "busy";
    }

    const session = authStore.getSession();

    const accessToken = authStore.getAccessToken();

    if (!session || !accessToken) {
      setErrorMessage("Không có phiên đăng nhập hợp lệ để đăng xuất.");

      return "no-session";
    }

    const controller = new AbortController();

    pendingRequest.current = controller;

    setIsLoggingOut(true);
    setErrorMessage(null);

    try {
      await authApi.logout(accessToken, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return "cancelled";
      }

      const latestSession = authStore.getSession();

      if (latestSession && latestSession !== session) {
        return "session-changed";
      }

      if (latestSession === session) {
        authStore.clearSession("logout");
      }

      return "success";
    } catch (error) {
      if (controller.signal.aborted) {
        return "cancelled";
      }

      setErrorMessage(getLogoutError(error));

      return "failed";
    } finally {
      if (pendingRequest.current === controller) {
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
