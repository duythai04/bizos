import { Monitor } from "lucide-react";

export function SessionListEmpty() {
  return (
    <div
      className="flex flex-col items-center
        justify-center gap-3 rounded-xl
        border border-dashed p-10 text-center"
    >
      <div
        className="flex size-12 items-center
          justify-center rounded-xl bg-muted
          text-muted-foreground"
      >
        <Monitor className="size-6" aria-hidden="true" />
      </div>

      <h3 className="font-semibold">Không có phiên đăng nhập</h3>

      <p className="text-sm text-muted-foreground">
        Không có dữ liệu phiên để hiển thị.
      </p>
    </div>
  );
}
