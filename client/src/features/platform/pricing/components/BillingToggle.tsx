import { cn } from "@/lib/utils";
import type { BillingCycle } from "@/types/plan.types";

interface BillingToggleProps {
  value: BillingCycle;
  onChange: (value: BillingCycle) => void;
}

export function BillingToggle({ value, onChange }: BillingToggleProps) {
  return (
    <div className="flex justify-center">
      <div
        role="group"
        aria-label="Chu kỳ thanh toán"
        className="inline-flex items-center gap-1 rounded-full border bg-muted p-1.5"
      >
        <button
          type="button"
          aria-pressed={value === "monthly"}
          onClick={() => onChange("monthly")}
          className={cn(
            "rounded-full px-4 py-3 text-sm font-medium transition-colors sm:px-6",
            value === "monthly"
              ? "bg-brand text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Hàng tháng
        </button>

        <button
          type="button"
          aria-pressed={value === "yearly"}
          onClick={() => onChange("yearly")}
          className={cn(
            "flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium transition-colors sm:px-6",
            value === "yearly"
              ? "bg-brand text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Hàng năm
          <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-800">
            -16,7%
          </span>
        </button>
      </div>
    </div>
  );
}
