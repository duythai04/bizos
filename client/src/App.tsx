import { useEffect, useSyncExternalStore } from "react";

import { LoaderCircle } from "lucide-react";

import { RouterProvider } from "react-router-dom";

import { router } from "@/routes/router";

import { httpClient } from "@/lib/http/http-client";

import { authStore } from "@/features/core/auth/stores/auth.store";

import { bootstrapAuth } from "@/features/core/auth/services/auth-bootstrap.service";

import { authRefreshScheduler } from "@/features/core/auth/services/auth-refresh-scheduler";

import { authRecoveryService } from "@/features/core/auth/services/auth-recovery.service";

import { hasCrossTabAuthLock } from "@/features/core/auth/services/auth-mutation-lock";

import { authSyncService } from "@/features/core/auth/services/auth-sync.service";

function App() {
  const authState = useSyncExternalStore(
    authStore.subscribe,
    authStore.getState,
    authStore.getInitialState,
  );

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

  let syncNotice: string | null = null;

  if (authState.status === "anonymous") {
    switch (authState.reason) {
      case "remote-logout":
        syncNotice = "Bạn đã đăng xuất từ một tab khác.";
        break;

      case "remote-password-reset":
        syncNotice = "Mật khẩu đã được đặt lại. Vui lòng đăng nhập lại.";
        break;

      case "remote-session-changed":
        syncNotice =
          "Phiên đăng nhập đã thay đổi ở tab khác. Vui lòng tải lại trang hoặc đăng nhập lại.";
        break;
    }
  }

  if (authStatus === "idle" || authStatus === "bootstrapping") {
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

        <p className="text-sm text-muted-foreground">Đang khởi tạo BizOS...</p>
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
          Không thể khôi phục phiên đăng nhập. Vui lòng kiểm tra kết nối hoặc
          tải lại trang.
        </div>
      )}

      {syncNotice && (
        <div
          role="status"
          className="border-b border-amber-200
            bg-amber-50 px-4 py-3 text-center
            text-sm text-amber-900"
        >
          {syncNotice}
        </div>
      )}

      <RouterProvider router={router} />
    </>
  );
}

export default App;
