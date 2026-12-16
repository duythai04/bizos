import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FrameProps {
  children: ReactNode;
  className?: string;
  label?: string;
}

export function BrowserFrame({ children, className, label = "app.bizos.vn" }: FrameProps) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15", className)}>
      <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="size-2.5 rounded-full bg-red-300" />
          <i className="size-2.5 rounded-full bg-amber-300" />
          <i className="size-2.5 rounded-full bg-emerald-300" />
        </span>
        <span className="mx-auto truncate rounded-md bg-white px-3 py-0.5 text-[10px] text-slate-500 ring-1 ring-slate-200">{label}</span>
      </div>
      {children}
    </div>
  );
}

export function LaptopFrame({ children, className }: FrameProps) {
  return (
    <div className={cn("relative", className)}>
      <div className="rounded-t-2xl border-[6px] border-b-0 border-slate-800 bg-slate-800 shadow-2xl shadow-slate-900/25">
        <div className="overflow-hidden rounded-t-md bg-white">{children}</div>
      </div>
      <div className="relative -mx-[6%] h-3 rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-400">
        <div className="absolute top-0 left-1/2 h-1 w-1/6 -translate-x-1/2 rounded-b bg-slate-500/50" />
      </div>
    </div>
  );
}

export function TabletFrame({ children, className }: FrameProps) {
  return (
    <div className={cn("rounded-[1.25rem] bg-slate-900 p-2 shadow-2xl shadow-slate-900/25 ring-1 ring-slate-700", className)}>
      <div className="overflow-hidden rounded-xl bg-white">{children}</div>
    </div>
  );
}

export function PhoneFrame({ children, className }: FrameProps) {
  return (
    <div className={cn("relative rounded-[1.9rem] bg-slate-900 p-1.5 shadow-2xl shadow-slate-900/30 ring-1 ring-slate-700", className)}>
      <div className="absolute top-2.5 left-1/2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-slate-900" aria-hidden="true" />
      <div className="overflow-hidden rounded-[1.5rem] bg-white">{children}</div>
    </div>
  );
}

// countertop pos terminal with a swivel stand
export function PosFrame({ children, className }: FrameProps) {
  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="w-full rounded-xl bg-slate-800 p-1.5 shadow-2xl shadow-slate-900/30">
        <div className="overflow-hidden rounded-md bg-white">{children}</div>
      </div>
      <div className="h-5 w-6 bg-gradient-to-b from-slate-600 to-slate-500" aria-hidden="true" />
      <div className="h-2.5 w-2/5 rounded-t-lg bg-slate-700" aria-hidden="true" />
    </div>
  );
}

export function MonitorFrame({ children, className }: FrameProps) {
  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="w-full rounded-xl border-[6px] border-slate-900 bg-slate-900 shadow-2xl shadow-slate-900/25">
        <div className="overflow-hidden rounded bg-white">{children}</div>
      </div>
      <div className="h-6 w-10 bg-gradient-to-b from-slate-400 to-slate-300" aria-hidden="true" />
      <div className="h-2 w-1/3 rounded-full bg-slate-300" aria-hidden="true" />
    </div>
  );
}
