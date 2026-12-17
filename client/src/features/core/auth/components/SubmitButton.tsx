import type { ComponentProps } from "react";

import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SubmitButtonProps = Omit<
  ComponentProps<typeof Button>,
  "type" | "asChild"
> & {
  loading?: boolean;
  loadingText?: string;
};

export function SubmitButton({
  loading = false,
  loadingText = "Đang xử lý...",
  disabled = false,
  className,
  children,
  ...props
}: SubmitButtonProps) {
  return (
    <Button
      {...props}
      type="submit"
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn("h-12 w-full gap-2 font-semibold", className)}
    >
      {loading ? (
        <>
          <LoaderCircle
            className="size-4 animate-spin
              motion-reduce:animate-none"
            aria-hidden="true"
          />

          {loadingText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
