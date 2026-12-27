"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { HomeMenuItem } from "@/lib/types";
import { Price, useArabic } from "../Language";
import { burgerRecipes } from "./motion";

const storageKey = (id: string) => "km-basket-" + id;
export function useBurgerBasket(items: HomeMenuItem[]) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    try {
      const saved: Record<string, number> = {};
      for (const id of burgerRecipes.keys()) {
        const stored = Number(localStorage.getItem(storageKey(id)));
        if (Number.isSafeInteger(stored) && stored > 0) saved[id] = stored;
      }
      setCounts(saved);
    } catch {
      /* Private browsing can disable storage. */
    }
  }, []);

  function update(id: string, value: number) {
    setCounts((previous) => ({ ...previous, [id]: value }));
    try {
      if (value) localStorage.setItem(storageKey(id), String(value));
      else localStorage.removeItem(storageKey(id));
    } catch {
      /* Keep the current session usable without persistent storage. */
    }
  }
  const lines = items.filter((item) => counts[item.id] > 0);
  const count = lines.reduce((sum, item) => sum + counts[item.id], 0);
  return { lines, counts, count, update };
}
export type Basket = ReturnType<typeof useBurgerBasket>;

export function total(item: HomeMenuItem, count: number) {
  return "QAR " + Number(item.price.replace("QAR ", "")) * count;
}
export function Quantity({
  value,
  change,
  removable = false,
}: {
  value: number;
  change: (n: number) => void;
  removable?: boolean;
}) {
  const ar = useArabic();
  const remove = removable && value === 1;
  return (
    <div className="burger-quantity">
      <button
        type="button"
        disabled={!removable && value === 1}
        aria-label={
          remove ? (ar ? "حذف من السلة" : "Remove from basket") : ar ? "تقليل الكمية" : "Decrease quantity"
        }
        onClick={() => change(value - 1)}
      >
        {remove ? <Trash2 size={16} /> : <Minus size={17} />}
      </button>
      <strong aria-live="polite">{value}</strong>
      <button
        type="button"
        aria-label={ar ? "زيادة الكمية" : "Increase quantity"}
        onClick={() => change(value + 1)}
      >
        <Plus size={17} />
      </button>
    </div>
  );
}

export function BasketLine({ item, basket }: { item: HomeMenuItem; basket: Basket }) {
  const ar = useArabic();
  const count = basket.counts[item.id];
  return (
    <div className="basket-line">
      <img width={64} height={64} src={item.image} alt="" />
      <div>
        <strong>{ar ? item.nameAr : item.name}</strong>
        <div>
          <Price value={total(item, count)} />
        </div>
      </div>
      <Quantity removable value={count} change={(value) => basket.update(item.id, value)} />
    </div>
  );
}
