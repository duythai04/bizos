import { useCallback, useMemo, useState } from "react";
import type { DemoDrink } from "../data/demo";

export interface CartLine {
  drink: DemoDrink;
  qty: number;
}

export type DemoOrderStatus = "draft" | "brewing" | "ready" | "paid";

// local-only cart state for the product demo; nothing is persisted or sent
export function useDemoCart() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [status, setStatus] = useState<DemoOrderStatus>("draft");

  const add = useCallback((drink: DemoDrink) => {
    setStatus("draft");
    setLines((prev) => {
      const found = prev.find((l) => l.drink.id === drink.id);
      if (found) return prev.map((l) => (l.drink.id === drink.id ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { drink, qty: 1 }];
    });
  }, []);

  const change = useCallback((id: string, delta: number) => {
    setLines((prev) => prev.flatMap((l) => (l.drink.id !== id ? [l] : l.qty + delta <= 0 ? [] : [{ ...l, qty: l.qty + delta }])));
  }, []);

  const reset = useCallback(() => {
    setLines([]);
    setStatus("draft");
  }, []);

  const total = useMemo(() => lines.reduce((s, l) => s + l.qty * l.drink.price, 0), [lines]);
  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);

  return { lines, status, setStatus, add, change, reset, total, count };
}
