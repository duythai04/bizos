import { cn } from "@/lib/utils";
import { BrandMark } from "./BrandMark";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: {
    icon: "size-8",
    text: "text-xl",
  },
  md: {
    icon: "size-10",
    text: "text-2xl",
  },
  lg: {
    icon: "size-14",
    text: "text-3xl",
  },
};

export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  const styles = sizes[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark className={cn("text-brand", styles.icon)} />

      <span className={cn("font-bold tracking-tight", styles.text)}>
        Biz<span className="text-brand">OS</span>
      </span>
    </span>
  );
}
