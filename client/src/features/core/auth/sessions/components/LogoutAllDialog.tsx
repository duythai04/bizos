import { AlertDialog } from "radix-ui";

import { LoaderCircle, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

interface LogoutAllDialogProps {
  open: boolean;

  busy: boolean;

  confirmDisabled?: boolean;

  errorMessage: string | null;

  onConfirm: () => void;

  onCancel: () => void;

  onRestoreFocus: () => void;
}

export function LogoutAllDialog({
  open,

  busy,

  confirmDisabled = false,

  errorMessage,

  onConfirm,

  onCancel,

  onRestoreFocus,
}: LogoutAllDialogProps) {
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !busy) {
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

          <AlertDialog.Title className="text-xl font-semibold">
            Đăng xuất tất cả thiết bị?
          </AlertDialog.Title>

          <AlertDialog.Description
            className="text-sm leading-relaxed
              text-muted-foreground"
          >
            Tất cả phiên đăng nhập của tài khoản BizOS sẽ bị thu hồi, bao gồm
            phiên hiện tại. Bạn sẽ cần đăng nhập lại để tiếp tục sử dụng hệ
            thống.
          </AlertDialog.Description>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border
                border-red-200 bg-red-50
                p-3 text-sm text-red-800"
            >
              {errorMessage}
            </div>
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
              disabled={busy || confirmDisabled}
              onClick={onConfirm}
              className="gap-2"
            >
              {busy && (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              )}

              {busy ? "Đang đăng xuất..." : "Xác nhận đăng xuất tất cả"}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
