import { useEffect, useRef, useState } from "react";

import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useAuthState } from "../../hooks/useAuthState";

import { useLogoutAll } from "../hooks/useLogoutAll";

import { logoutAllService } from "../services/logout-all.service";

import { LogoutAllDialog } from "./LogoutAllDialog";

interface LogoutAllDevicesProps {
  service?: typeof logoutAllService;
}

export function LogoutAllDevices({
  service = logoutAllService,
}: LogoutAllDevicesProps) {
  const authState = useAuthState();

  const {
    logoutAll,

    isLoggingOutAll,

    error,

    clearError,
  } = useLogoutAll(service);

  const [open, setOpen] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const userPublicId = authState.session?.response.user.publicId;

  const sessionPublicId = authState.session?.response.session.publicId;

  useEffect(() => {
    setOpen(false);
  }, [userPublicId, sessionPublicId]);

  const disabled = authState.status !== "authenticated" || isLoggingOutAll;

  async function confirmLogoutAll() {
    if (disabled) {
      return;
    }

    const result = await logoutAll();

    if (result.status === "success") {
      setOpen(false);
    }
  }

  function closeDialog() {
    if (isLoggingOutAll) {
      return;
    }

    clearError();

    setOpen(false);
  }

  if (!authState.session) {
    return null;
  }

  return (
    <section
      className="space-y-4 rounded-xl
        border border-red-200 bg-background p-5"
    >
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Đăng xuất toàn bộ phiên</h2>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Thu hồi quyền truy cập trên tất cả thiết bị đang đăng nhập tài khoản
          BizOS, kể cả thiết bị này.
        </p>
      </div>

      <Button
        ref={triggerRef}
        type="button"
        variant="destructive"
        disabled={disabled}
        className="gap-2"
        onClick={() => {
          clearError();

          setOpen(true);
        }}
      >
        <LogOut className="size-4" aria-hidden="true" />
        Đăng xuất tất cả thiết bị
      </Button>

      <LogoutAllDialog
        open={open}
        busy={isLoggingOutAll}
        confirmDisabled={disabled || error?.reason === "uncertain"}
        errorMessage={error?.message ?? null}
        onConfirm={() => void confirmLogoutAll()}
        onCancel={closeDialog}
        onRestoreFocus={() => {
          triggerRef.current?.focus();
        }}
      />
    </section>
  );
}
