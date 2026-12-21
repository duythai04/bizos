import { CircleAlert, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { SessionManagementError } from "../types/session-management.types";

interface SessionListErrorProps {
  error: SessionManagementError;

  onRetry: () => void;

  retryDisabled?: boolean;
}

export function SessionListError({
  error,

  onRetry,

  retryDisabled = false,
}: SessionListErrorProps) {
  return (
    <div
      className="space-y-5 rounded-xl
        border border-red-200 bg-red-50 p-6"
    >
      <div className="flex items-start gap-3">
        <CircleAlert
          className="mt-0.5 size-5 shrink-0 text-red-700"
          aria-hidden="true"
        />

        <div className="space-y-2">
          <h3 className="font-semibold text-red-900">
            Không thể tải phiên đăng nhập
          </h3>

          <p role="alert" className="text-sm leading-relaxed text-red-800">
            {error.message}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={retryDisabled}
        className="gap-2"
        onClick={onRetry}
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Thử lại
      </Button>
    </div>
  );
}
