import { useEffect } from "react";

import { LoaderCircle } from "lucide-react";

import { RouterProvider } from "react-router-dom";

import { router } from "@/routes/router";

import { httpClient } from "@/lib/http/http-client";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { AuthSessionFeedback } from "@/features/core/auth/components/AuthSessionFeedback";

import { bootstrapAuth } from "@/features/core/auth/services/auth-bootstrap.service";

import { authRefreshScheduler } from "@/features/core/auth/services/auth-refresh-scheduler";

import { authRecoveryService } from "@/features/core/auth/services/auth-recovery.service";

import { hasCrossTabAuthLock } from "@/features/core/auth/services/auth-mutation-lock";

import { authSyncService } from "@/features/core/auth/services/auth-sync.service";

function App() {
  const authState = useAuthState();

  const authStatus = authState.status;

  useEffect(() => {
    if (!hasCrossTabAuthLock()) {
      void bootstrapAuth();

      return undefined;
    }

    const removeRecovery = httpClient.setUnauthorizedRecovery(
      authRecoveryService.capture,
    );

    const stopSync = authSyncService.start();

    void bootstrapAuth();

    const stopScheduler = authRefreshScheduler.start();

    return () => {
      stopScheduler();

      removeRecovery();

      stopSync();
    };
  }, []);

  if (authStatus === "idle" || authStatus === "bootstrapping") {
    return (
      <div
        role="status"
        className="flex min-h-dvh flex-col
          items-center justify-center
          gap-4 bg-background"
      >
        <LoaderCircle
          className="size-8 animate-spin text-primary"
          aria-hidden="true"
        />

        <p className="text-sm text-muted-foreground">Đang khởi tạo BizOS...</p>
      </div>
    );
  }

  return (
    <>
      <AuthSessionFeedback state={authState} />

      <RouterProvider router={router} />
    </>
  );
}

export default App;
