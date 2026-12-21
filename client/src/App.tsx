import { useEffect } from "react";

import { LoaderCircle } from "lucide-react";

import { RouterProvider } from "react-router-dom";

import { router } from "@/routes/router";

import { httpClient } from "@/lib/http/http-client";

import { authApi } from "@/features/core/auth/api/auth.api";

import { authStore } from "@/features/core/auth/stores/auth.store";

import { bootstrapAuth } from "@/features/core/auth/services/auth-bootstrap.service";

import { authRefreshScheduler } from "@/features/core/auth/services/auth-refresh-scheduler";

import { authRecoveryService } from "@/features/core/auth/services/auth-recovery.service";

import { hasCrossTabAuthLock } from "@/features/core/auth/services/auth-mutation-lock";

import { useAuthStatus } from "@/features/core/auth/hooks/useAuthState";

function App() {
  const authStatus = useAuthStatus();

  useEffect(() => {
    if (!hasCrossTabAuthLock()) {
      void bootstrapAuth();

      return undefined;
    }

    const removeRecovery = httpClient.setUnauthorizedRecovery(
      authRecoveryService.capture,
    );

    void bootstrapAuth();

    const stopScheduler = authRefreshScheduler.start();

    return () => {
      removeRecovery();

      stopScheduler();
    };
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) {
      return;
    }

    const debug = {
      status() {
        const state = authStore.getState();

        return {
          status: state.status,
          hasSession: Boolean(state.session),
          hasAccessToken: Boolean(authStore.getAccessToken()),
          webLocksSupported: hasCrossTabAuthLock(),
          schedulerRunning: authRefreshScheduler.isRunning(),
        };
      },

      async testConcurrentRecovery() {
        const state = authStore.getState();

        if (state.status !== "authenticated") {
          return {
            passed: false,
            reason: "Not authenticated",
            status: state.status,
          };
        }

        if (
          state.session.response.user.email !==
          "login.test@bizos.local"
        ) {
          return {
            passed: false,
            reason: "Use the development test account",
          };
        }

        if (!hasCrossTabAuthLock()) {
          return {
            passed: false,
            reason: "Web Locks unavailable",
          };
        }

        const expectedUserId =
          state.session.response.user.publicId;

        const expectedSessionId =
          state.session.response.session.publicId;

        const rejectedToken = "header.payload.signature";

        authStore.setAuthenticated({
          ...state.session.response,
          accessToken: rejectedToken,
        });

        const options = {
          recoverUnauthorized: true,
        };

        const [userA, userB, sessions] = await Promise.all([
          authApi.getCurrentUser(
            rejectedToken,
            options,
          ),

          authApi.getCurrentUser(
            rejectedToken,
            options,
          ),

          authApi.getSessions(
            rejectedToken,
            options,
          ),
        ]);

        const currentState = authStore.getState();

        const currentToken = authStore.getAccessToken();

        const currentSession = sessions.find(
          (session) => session.current,
        );

        const requestA =
          userA.publicId === expectedUserId;

        const requestB =
          userB.publicId === expectedUserId;

        const requestC = Array.isArray(sessions);

        const tokenReplaced =
          Boolean(currentToken) &&
          currentToken !== rejectedToken;

        const sameSession =
          currentSession?.publicId === expectedSessionId &&
          currentState.session?.response.session.publicId ===
            expectedSessionId;

        const passed =
          requestA &&
          requestB &&
          requestC &&
          tokenReplaced &&
          sameSession &&
          currentState.status === "authenticated";

        return {
          requestA,
          requestB,
          requestC,
          tokenReplaced,
          sameSession,
          status: currentState.status,
          passed,
        };
      },
    };

    Object.assign(window, {
      bizosAuthDebug: debug,
    });

    return () => {
      Reflect.deleteProperty(window, "bizosAuthDebug");
    };
  }, []);

  if (
    authStatus === "idle" ||
    authStatus === "bootstrapping"
  ) {
    return (
      <div
        role="status"
        className="flex min-h-dvh flex-col items-center
          justify-center gap-4 bg-background"
      >
        <LoaderCircle
          className="size-8 animate-spin text-primary"
          aria-hidden="true"
        />

        <p className="text-sm text-muted-foreground">
          Đang khởi tạo BizOS...
        </p>
      </div>
    );
  }

  return (
    <>
      {authStatus === "unavailable" && (
        <div
          role="status"
          className="border-b border-amber-200
            bg-amber-50 px-4 py-3 text-center
            text-sm text-amber-900"
        >
          Không thể khôi phục phiên đăng nhập.
          Vui lòng kiểm tra kết nối hoặc tải lại trang.
        </div>
      )}

      <RouterProvider router={router} />
    </>
  );
}

export default App;