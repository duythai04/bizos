import { useEffect } from "react";

import { LoaderCircle } from "lucide-react";

import { RouterProvider } from "react-router-dom";

import { router } from "@/routes/router";

import { bootstrapAuth } from "@/features/core/auth/services/auth-bootstrap.service";

import { authRefreshScheduler } from "@/features/core/auth/services/auth-refresh-scheduler";

import { hasCrossTabAuthLock } from "@/features/core/auth/services/auth-mutation-lock";

import { useAuthStatus } from "@/features/core/auth/hooks/useAuthState";

function App() {
  const authStatus = useAuthStatus();

  useEffect(() => {
    void bootstrapAuth();

    if (!hasCrossTabAuthLock()) {
      return undefined;
    }

    return authRefreshScheduler.start();
  }, []);

  if (
    authStatus === "idle" ||
    authStatus === "bootstrapping"
  ) {
    return (
      <div
        role="status"
        className="flex min-h-dvh flex-col
          items-center justify-center gap-4
          bg-background"
      >
        <LoaderCircle
          className="size-8 animate-spin
            text-primary"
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