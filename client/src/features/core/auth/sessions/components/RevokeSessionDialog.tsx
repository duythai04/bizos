import { AlertDialog } from "radix-ui";

import { LoaderCircle, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { ManagedSession } from "../types/session-management.types";

import { getSessionDevice } from "../utils/session-display.utils";

interface RevokeSessionDialogProps {
  session: ManagedSession | null;

  busy: boolean;

  confirmDisabled?: boolean;

  errorMessage: string | null;

  onConfirm: () => void;

  onCancel: () => void;

  onRestoreFocus: () => void;
}

export function RevokeSessionDialog({
  session,

  busy,

  confirmDisabled = false,

  errorMessage,

  onConfirm,

  onCancel,

  onRestoreFocus,
}: RevokeSessionDialogProps) {
  const device = session ? getSessionDevice(session.userAgent) : null;

  return (
    <AlertDialog.Root
      open={session !== null}
      onOpenChange={(open) => {
        if (!open && !busy) {
          onCancel();
        }
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay
          className="fixed inset-0 z-50
            bg-black/50"
        />

        <AlertDialog.Content
          aria-busy={busy}
          onEscapeKeyDown={(event) => {
            if (busy) {
              event.preventDefault();
            }
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();

            onRestoreFocus();
          }}
          className="fixed left-1/2 top-1/2 z-50
            w-[calc(100%-2rem)] max-w-md
            -translate-x-1/2 -translate-y-1/2
            space-y-5 rounded-2xl border
            bg-background p-6 shadow-xl"
        >
          <div
            className="flex size-12 items-center
              justify-center rounded-xl
              bg-red-100 text-red-700"
          >
            <LogOut className="size-6" aria-hidden="true" />
          </div>

          <div className="space-y-3">
            <AlertDialog.Title className="text-xl font-semibold">
              Đăng xuất thiết bị?
            </AlertDialog.Title>

            <AlertDialog.Description
              className="text-sm leading-relaxed
                text-muted-foreground"
            >
              Thiết bị này sẽ bị đăng xuất khỏi tài khoản BizOS. Phiên đăng nhập
              hiện tại của bạn không bị ảnh hưởng.
            </AlertDialog.Description>
          </div>

          {device && (
            <div
              className="space-y-1 rounded-xl
                border bg-muted/40 p-4"
            >
              <p className="break-words font-medium">{device.label}</p>

              <p
                className="break-all text-sm
                  text-muted-foreground"
              >
                IP: {session?.ipAddress ?? "Không xác định"}
              </p>
            </div>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border
                border-red-200 bg-red-50
                p-3 text-sm text-red-800"
            >
              {errorMessage}
            </p>
          )}

          <div
            className="flex flex-col-reverse
              gap-3 sm:flex-row sm:justify-end"
          >
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline" disabled={busy}>
                Hủy
              </Button>
            </AlertDialog.Cancel>

            <Button
              type="button"
              variant="destructive"
              className="gap-2"
              disabled={busy || confirmDisabled || !session}
              onClick={onConfirm}
            >
              {busy && (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              )}

              {busy ? "Đang đăng xuất..." : "Xác nhận đăng xuất"}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
