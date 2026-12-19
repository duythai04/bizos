import { useEffect, useRef, useState } from "react";

import { authApi } from "../api/auth.api";

import {
  clearLoginSession,
  getLoginSession,
} from "../state/login-session.memory";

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

    const session = getLoginSession();

    if (!session || Date.now() >= session.accessTokenExpiresAt) {
      setErrorMessage("Không có phiên đăng nhập hợp lệ để đăng xuất.");

      return "no-session";
    }

    const controller = new AbortController();

    pendingRequest.current = controller;

    setIsLoggingOut(true);
    setErrorMessage(null);

    try {
      await authApi.logout(session.response.accessToken, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return "cancelled";
      }

      const latestSession = getLoginSession();

      if (latestSession && latestSession !== session) {
        return "session-changed";
      }

      if (latestSession === session) {
        clearLoginSession();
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
