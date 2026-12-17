import { Globe } from "lucide-react";

export function AuthFooter() {
  return (
    <footer
      className="flex flex-wrap items-center
        justify-center gap-x-5 gap-y-2
        px-5 py-6 text-xs text-muted-foreground"
    >
      <span>© {new Date().getFullYear()} BizOS</span>

      <span className="inline-flex items-center gap-1.5">
        <Globe className="size-3.5" aria-hidden="true" />
        Tiếng Việt
      </span>
    </footer>
  );
}
