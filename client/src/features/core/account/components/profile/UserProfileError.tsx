import { CircleAlert, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { ProfileError } from "../../types/user-profile.types";

interface UserProfileErrorProps {
  error: ProfileError;

  canRetry: boolean;

  onRetry: () => void;
}

export function UserProfileError({
  error,
  canRetry,
  onRetry,
}: UserProfileErrorProps) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border bg-card p-8 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-red-100 text-red-700">
        <CircleAlert className="size-7" aria-hidden="true" />
      </div>

      <div role="alert" className="space-y-2">
        <h2 className="text-lg font-semibold">Không thể tải hồ sơ cá nhân</h2>

        <p className="max-w-md text-sm text-muted-foreground">
          {error.message}
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={!canRetry}
        onClick={onRetry}
        className="gap-2"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Thử lại
      </Button>
    </section>
  );
}
