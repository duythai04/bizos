import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface LandingHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
  id?: string;
  invert?: boolean;
}

export function LandingHeading({ eyebrow, title, lead, align = "center", className, id, invert }: LandingHeadingProps) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl", className)}>
      {eyebrow && (
        <span className={cn("eyebrow-pill", invert && "border-white/20 bg-white/10 text-emerald-200")}>
          {eyebrow}
        </span>
      )}
      <h2 id={id} className={cn("section-title", invert && "text-white")}>
        {title}
      </h2>
      {lead && <p className={cn("section-lead", invert && "text-slate-300")}>{lead}</p>}
    </div>
  );
}
