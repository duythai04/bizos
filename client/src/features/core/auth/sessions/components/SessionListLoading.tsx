import { LoaderCircle } from "lucide-react";

export function SessionListLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <div
        className="flex items-center gap-2
          text-sm text-muted-foreground"
      >
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        Đang tải danh sách phiên đăng nhập...
      </div>

      {[0, 1].map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="space-y-5 rounded-xl border
            bg-card p-5 motion-safe:animate-pulse"
        >
          <div className="flex gap-4">
            <div className="size-12 rounded-xl bg-muted" />

            <div className="flex-1 space-y-3">
              <div className="h-5 w-2/5 rounded bg-muted" />

              <div className="h-4 w-1/4 rounded bg-muted" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((field) => (
              <div key={field} className="space-y-2">
                <div className="h-3 w-1/2 rounded bg-muted" />

                <div className="h-4 w-3/4 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
