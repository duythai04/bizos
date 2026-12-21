export function UserProfileLoading() {
  return (
    <section
      role="status"
      aria-label="Đang tải hồ sơ cá nhân"
      className="space-y-6 rounded-xl border bg-card p-6"
    >
      <div className="flex items-center gap-4">
        <div className="size-20 animate-pulse rounded-full bg-muted" />

        <div className="flex-1 space-y-3">
          <div className="h-5 w-40 max-w-full animate-pulse rounded bg-muted" />

          <div className="h-4 w-56 max-w-full animate-pulse rounded bg-muted" />
        </div>
      </div>

      <div className="grid gap-6 border-t pt-6 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="space-y-3">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />

            <div className="h-5 w-full animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>

      <span className="sr-only">Đang tải thông tin cá nhân...</span>
    </section>
  );
}
