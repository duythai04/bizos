import {
  Laptop,
  Smartphone,
  Monitor,
  LoaderCircle,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type { ManagedSession } from "../types/session-management.types";

import {
  getSessionDevice,
  formatSessionDate,
} from "../utils/session-display.utils";

import { SessionStatusBadge } from "./SessionStatusBadge";

interface SessionCardProps {
  session: ManagedSession;

  onRevoke: (publicId: string) => void;

  isRevoking?: boolean;

  actionsDisabled?: boolean;
}

export function SessionCard({
  session,

  onRevoke,

  isRevoking = false,

  actionsDisabled = false,
}: SessionCardProps) {
  const device = getSessionDevice(session.userAgent);

  const DeviceIcon =
    device.kind === "mobile"
      ? Smartphone
      : device.kind === "desktop"
        ? Laptop
        : Monitor;

  const canRevoke = !session.current && session.status === "ACTIVE";

  return (
    <article
      className={[
        "rounded-xl border bg-card p-5",
        "transition-colors",

        session.current ? "border-emerald-300" : "",
      ].join(" ")}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-4">
          <div
            className="flex size-12 shrink-0
              items-center justify-center
              rounded-xl bg-muted text-muted-foreground"
          >
            <DeviceIcon className="size-6" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <h3 className="break-words font-semibold">{device.label}</h3>

            <div className="flex flex-wrap gap-2">
              <SessionStatusBadge status={session.status} />

              {session.current && (
                <span
                  className="inline-flex items-center
                    gap-1.5 rounded-full bg-primary/10
                    px-2.5 py-1 text-xs font-medium
                    text-primary"
                >
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Phiên hiện tại
                </span>
              )}
            </div>
          </div>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="space-y-1">
            <dt className="text-muted-foreground">Địa chỉ IP</dt>

            <dd className="break-all font-medium">
              {session.ipAddress ?? "Không xác định"}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="text-muted-foreground">Thời điểm đăng nhập</dt>

            <dd className="font-medium">
              {formatSessionDate(session.createdAt)}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="text-muted-foreground">Hoạt động gần nhất</dt>

            <dd className="font-medium">
              {formatSessionDate(session.lastActivityAt)}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="text-muted-foreground">Hết hạn</dt>

            <dd className="font-medium">
              {formatSessionDate(session.expiresAt)}
            </dd>
          </div>
        </dl>

        {canRevoke && (
          <div
            className="flex justify-end
              border-t pt-4"
          >
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              disabled={actionsDisabled || isRevoking}
              onClick={() => onRevoke(session.publicId)}
            >
              {isRevoking ? (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <LogOut className="size-4" aria-hidden="true" />
              )}

              {isRevoking ? "Đang đăng xuất..." : "Đăng xuất thiết bị"}
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
