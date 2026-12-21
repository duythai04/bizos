import type { SessionStatus } from "../../types";

interface SessionStatusBadgeProps {
  status: SessionStatus;
}

const statusConfig: Record<
  SessionStatus,
  {
    label: string;

    className: string;
  }
> = {
  ACTIVE: {
    label: "Đang hoạt động",

    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },

  REVOKED: {
    label: "Đã thu hồi",

    className: "border-red-200 bg-red-50 text-red-700",
  },

  EXPIRED: {
    label: "Đã hết hạn",

    className: "border-slate-200 bg-slate-100 text-slate-600",
  },
};

export function SessionStatusBadge({ status }: SessionStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={[
        "inline-flex items-center rounded-full",
        "border px-2.5 py-1 text-xs font-medium",

        config.className,
      ].join(" ")}
    >
      {config.label}
    </span>
  );
}
